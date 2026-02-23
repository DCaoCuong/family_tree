/**
 * FamilyTreeView – mobile-optimised family tree visualisation.
 *
 * Architecture:
 *  1. Receives `TreeNode[]` (recursive) from the API.
 *  2. Flattens into a d3-hierarchy and lays it out with `d3.tree()`.
 *  3. Renders SVG nodes (MemberNode) + curved connector lines.
 *  4. Pan + pinch-to-zoom via react-native-gesture-handler / Reanimated.
 *  5. Floating TreeControls overlay for programmatic zoom.
 */
import { useCallback, useMemo, useState } from 'react';
import { View, StyleSheet, Dimensions, Text, TouchableOpacity } from 'react-native';
import Svg, { G, Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    runOnJS,
} from 'react-native-reanimated';
import { hierarchy, tree as d3Tree } from 'd3-hierarchy';
import type { FamilyMemberDto } from '@repo/shared/types';

import { MemberNode, NODE_WIDTH, NODE_HEIGHT } from './MemberNode';
import { TreeControls } from './TreeControls';
import type { TreeNode } from '@/lib/api/family-member';

// ─── Layout tuning ──────────────────────────────────────────
const HORIZONTAL_SPACING = NODE_WIDTH + 36;   // px between sibling centres
const VERTICAL_SPACING = NODE_HEIGHT + 60;    // px between generations
const PADDING = 60;                            // canvas edge padding
const MIN_SCALE = 0.25;
const MAX_SCALE = 2.5;
const ZOOM_STEP = 0.25;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Helpers ────────────────────────────────────────────────

/** Convert recursive TreeNode[] into a single virtual root for d3 */
function toD3Hierarchy(nodes: TreeNode[]) {
    // If a single root, use it directly; otherwise create a virtual root
    const virtualRoot: TreeNode =
        nodes.length === 1
            ? nodes[0]
            : {
                member: {
                    id: '__root__',
                    fullName: 'Root',
                    gender: 'OTHER',
                    generation: 0,
                } as FamilyMemberDto,
                children: nodes,
            };

    return hierarchy(virtualRoot, (d) => (d.children.length > 0 ? d.children : undefined));
}

/** Curved vertical connector path (parent → child) */
function connectorPath(
    sx: number,
    sy: number,
    tx: number,
    ty: number,
): string {
    const midY = (sy + ty) / 2;
    return `M ${sx} ${sy + NODE_HEIGHT / 2}
            C ${sx} ${midY}, ${tx} ${midY}, ${tx} ${ty - NODE_HEIGHT / 2}`;
}

// ─── Props ──────────────────────────────────────────────────
interface FamilyTreeViewProps {
    treeData: TreeNode[];
    onMemberPress?: (member: FamilyMemberDto) => void;
}

// ─── Component ──────────────────────────────────────────────
export function FamilyTreeView({ treeData, onMemberPress }: FamilyTreeViewProps) {
    const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
    const [zoomDisplay, setZoomDisplay] = useState(1);

    // ── Gesture shared values ──
    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const savedTranslateX = useSharedValue(0);
    const savedTranslateY = useSharedValue(0);

    // ── Build d3 layout ──
    const { layoutRoot, svgWidth, svgHeight } = useMemo(() => {
        if (!treeData || treeData.length === 0) {
            return { layoutRoot: null, svgWidth: SCREEN_WIDTH, svgHeight: SCREEN_HEIGHT };
        }

        const root = toD3Hierarchy(treeData);
        const treeLayout = d3Tree<TreeNode>().nodeSize([HORIZONTAL_SPACING, VERTICAL_SPACING]);
        treeLayout(root);

        // Calculate bounding box
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        root.each((node) => {
            if (node.x !== undefined && node.y !== undefined) {
                minX = Math.min(minX, node.x);
                maxX = Math.max(maxX, node.x);
                minY = Math.min(minY, node.y);
                maxY = Math.max(maxY, node.y);
            }
        });

        const w = maxX - minX + NODE_WIDTH + PADDING * 2;
        const h = maxY - minY + NODE_HEIGHT + PADDING * 2;

        // Shift nodes so the tree is centred in the SVG
        const offsetX = -minX + NODE_WIDTH / 2 + PADDING;
        const offsetY = -minY + NODE_HEIGHT / 2 + PADDING;

        root.each((node) => {
            (node as any).x += offsetX;
            (node as any).y += offsetY;
        });

        return { layoutRoot: root, svgWidth: Math.max(w, SCREEN_WIDTH), svgHeight: Math.max(h, SCREEN_HEIGHT) };
    }, [treeData]);

    // ── Gestures ──
    const updateZoomDisplay = useCallback((v: number) => setZoomDisplay(v), []);

    const panGesture = Gesture.Pan()
        .onStart(() => {
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
        })
        .onUpdate((e) => {
            translateX.value = savedTranslateX.value + e.translationX;
            translateY.value = savedTranslateY.value + e.translationY;
        })
        .minPointers(1)
        .maxPointers(2);

    const pinchGesture = Gesture.Pinch()
        .onStart(() => {
            savedScale.value = scale.value;
        })
        .onUpdate((e) => {
            const newScale = Math.min(Math.max(savedScale.value * e.scale, MIN_SCALE), MAX_SCALE);
            scale.value = newScale;
            runOnJS(updateZoomDisplay)(Math.round(newScale * 100) / 100);
        });

    const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture);

    const animatedContainerStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    // ── Zoom callbacks for controls ──
    const handleZoomIn = useCallback(() => {
        const newScale = Math.min(scale.value + ZOOM_STEP, MAX_SCALE);
        scale.value = withTiming(newScale, { duration: 200 });
        setZoomDisplay(Math.round(newScale * 100) / 100);
    }, []);

    const handleZoomOut = useCallback(() => {
        const newScale = Math.max(scale.value - ZOOM_STEP, MIN_SCALE);
        scale.value = withTiming(newScale, { duration: 200 });
        setZoomDisplay(Math.round(newScale * 100) / 100);
    }, []);

    const handleFitToScreen = useCallback(() => {
        scale.value = withTiming(1, { duration: 300 });
        translateX.value = withTiming(0, { duration: 300 });
        translateY.value = withTiming(0, { duration: 300 });
        setZoomDisplay(1);
    }, []);

    // ── Member press ──
    const handleMemberPress = useCallback(
        (member: FamilyMemberDto) => {
            setSelectedMemberId(member.id);
            onMemberPress?.(member);
        },
        [onMemberPress],
    );

    // ── Empty state ──
    if (!layoutRoot) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>🌳</Text>
                <Text style={styles.emptyTitle}>Chưa có dữ liệu gia phả</Text>
                <Text style={styles.emptySubtitle}>
                    Thêm thành viên đầu tiên để bắt đầu xây dựng cây gia phả
                </Text>
            </View>
        );
    }

    // ── Collect nodes + links for rendering ──
    const nodes = layoutRoot.descendants().filter((n) => n.data.member.id !== '__root__');
    const links = layoutRoot.links().filter(
        (l) => l.source.data.member.id !== '__root__',
    );

    return (
        <View style={styles.container}>
            {/* ── Header bar ── */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>🌳 Gia Phả</Text>
                <Text style={styles.headerBadge}>
                    {nodes.length} thành viên
                </Text>
            </View>

            {/* ── Tree canvas ── */}
            <GestureDetector gesture={composedGesture}>
                <Animated.View style={[styles.canvas, animatedContainerStyle]}>
                    <Svg width={svgWidth} height={svgHeight}>
                        <Defs>
                            <LinearGradient id="link-gradient" x1="0" y1="0" x2="0" y2="1">
                                <Stop offset="0" stopColor="#94a3b8" stopOpacity="0.5" />
                                <Stop offset="1" stopColor="#94a3b8" stopOpacity="0.2" />
                            </LinearGradient>
                        </Defs>

                        {/* Connector lines */}
                        <G>
                            {links.map((link, i) => (
                                <Path
                                    key={`link-${i}`}
                                    d={connectorPath(
                                        link.source.x!,
                                        link.source.y!,
                                        link.target.x!,
                                        link.target.y!,
                                    )}
                                    fill="none"
                                    stroke="url(#link-gradient)"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                />
                            ))}
                        </G>

                        {/* Member nodes */}
                        <G>
                            {nodes.map((node) => (
                                <MemberNode
                                    key={node.data.member.id}
                                    member={node.data.member}
                                    x={node.x!}
                                    y={node.y!}
                                    isSelected={selectedMemberId === node.data.member.id}
                                    onPress={handleMemberPress}
                                />
                            ))}
                        </G>
                    </Svg>
                </Animated.View>
            </GestureDetector>

            {/* ── Floating controls ── */}
            <TreeControls
                zoomLevel={zoomDisplay}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                onFitToScreen={handleFitToScreen}
            />
        </View>
    );
}

// ─── Styles ─────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafb',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 56,
        paddingBottom: 12,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: -0.3,
    },
    headerBadge: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1e6b3a',
        backgroundColor: '#dcfce7',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        overflow: 'hidden',
    },
    canvas: {
        flex: 1,
    },

    // Empty state
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        backgroundColor: '#f8fafb',
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 15,
        color: '#64748b',
        textAlign: 'center',
        lineHeight: 22,
    },
});
