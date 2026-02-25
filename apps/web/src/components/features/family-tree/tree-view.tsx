/**
 * Tree View Component
 * React Flow-based family tree visualization with automatic layout
 */

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactFlow, {
    type Node,
    type Edge,
    Controls,
    MiniMap,
    Background,
    useNodesState,
    useEdgesState,
    MarkerType,
    Panel,
    type NodeTypes,
} from 'reactflow';
import dagre from 'dagre';
import { ZoomIn, ZoomOut, Maximize, } from 'lucide-react';
import { MemberNode, type MemberNodeData } from './member-node';
import type { FamilyMemberDto } from '@repo/shared/types';
import type { TreeNode } from '@/lib/api/family-tree';
import { ExportTreeDialog } from './export-tree-dialog';

import 'reactflow/dist/style.css';

// ============================================
// Types
// ============================================

interface TreeViewProps {
    treeData: TreeNode;
    onNodeClick?: (member: FamilyMemberDto) => void;
    selectedMemberId?: string;
}

// Custom node types  
const nodeTypes = {
    memberNode: MemberNode as any,
} as NodeTypes;

// ============================================
// Layout Algorithm
// ============================================

const getLayoutedElements = (
    nodes: Node<MemberNodeData>[],
    edges: Edge[],
    direction: 'TB' | 'LR' = 'TB'
) => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    const isHorizontal = direction === 'LR';
    dagreGraph.setGraph({
        rankdir: direction,
        nodesep: isHorizontal ? 120 : 80,
        ranksep: isHorizontal ? 150 : 100,
        marginx: 50,
        marginy: 50,
    });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: 200, height: 180 });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    nodes.forEach((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        node.position = {
            x: nodeWithPosition.x - 100,
            y: nodeWithPosition.y - 90,
        };
    });

    return { nodes, edges };
};

// ============================================
// Tree Data Conversion
// ============================================

const convertTreeToFlow = (
    tree: TreeNode,
    onExpand?: (id: string) => void,
    selectedId?: string,
    expandedIds: Set<string> = new Set()
): { nodes: Node<MemberNodeData>[]; edges: Edge[] } => {
    const nodes: Node<MemberNodeData>[] = [];
    const edges: Edge[] = [];

    const traverse = (node: TreeNode, parentId?: string) => {
        // Create node
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedIds.has(node.id);

        nodes.push({
            id: node.id,
            type: 'memberNode',
            position: { x: 0, y: 0 }, // Will be calculated by dagre
            data: {
                ...node,
                hasChildren,
                isExpanded,
                onExpand,
                isSelected: node.id === selectedId,
            },
        });

        // Create edge from parent
        if (parentId) {
            edges.push({
                id: `${parentId}-${node.id}`,
                source: parentId,
                target: node.id,
                type: 'smoothstep',
                animated: false,
                style: { stroke: '#3b82f6', strokeWidth: 2 },
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: '#3b82f6',
                    width: 20,
                    height: 20,
                },
            });
        }

        // Recursively traverse children if expanded
        if (hasChildren && (isExpanded || !parentId)) {
            node.children!.forEach((child) => {
                traverse(child, node.id);
            });
        }

        // Handle spouses (horizontal connections)
        if (node.spouses && node.spouses.length > 0) {
            node.spouses.forEach((spouse) => {
                // Add spouse node
                nodes.push({
                    id: spouse.id,
                    type: 'memberNode',
                    position: { x: 0, y: 0 },
                    data: {
                        ...spouse,
                        hasChildren: false,
                        isExpanded: false,
                        isSelected: spouse.id === selectedId,
                    },
                });

                // Create spouse connection edge
                edges.push({
                    id: `${node.id}-spouse-${spouse.id}`,
                    source: node.id,
                    target: spouse.id,
                    type: 'straight',
                    style: { stroke: '#ec4899', strokeWidth: 2, strokeDasharray: '5,5' },
                    label: '♥',
                    labelStyle: { fill: '#ec4899', fontSize: 16 },
                });
            });
        }
    };

    traverse(tree);

    return { nodes, edges };
};

// ============================================
// Component
// ============================================

export function TreeView({ treeData, onNodeClick, selectedMemberId }: TreeViewProps) {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
    const [rfInstance, setRfInstance] = useState<any>(null);

    // Handle node expansion
    const handleExpand = useCallback((id: string) => {
        setExpandedIds((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    }, []);

    // Convert tree data to React Flow format
    useEffect(() => {
        if (!treeData) return;

        const { nodes: flowNodes, edges: flowEdges } = convertTreeToFlow(
            treeData,
            handleExpand,
            selectedMemberId,
            expandedIds
        );

        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            flowNodes,
            flowEdges,
            'TB' // Top to Bottom
        );

        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
    }, [treeData, handleExpand, selectedMemberId, expandedIds, setNodes, setEdges]);

    // Handle node click
    const handleNodeClick = useCallback(
        (_event: React.MouseEvent, node: Node<MemberNodeData>) => {
            if (onNodeClick) {
                onNodeClick(node.data);
            }
        },
        [onNodeClick]
    );

    return (
        <div className="w-full h-full bg-slate-950">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeClick={handleNodeClick}
                onInit={setRfInstance}
                fitView
                minZoom={0.1}
                maxZoom={1.5}
                defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
                proOptions={{ hideAttribution: true }}
            >
                <Background color="#1e293b" gap={16} />
                <Controls
                    className="bg-slate-800 border-white/10"
                    showInteractive={false}
                />
                <MiniMap
                    className="bg-slate-800/50 border border-white/10"
                    nodeColor={(node) => {
                        const data = node.data as MemberNodeData;
                        return data.gender === 'MALE'
                            ? '#3b82f6'
                            : data.gender === 'FEMALE'
                                ? '#ec4899'
                                : '#6b7280';
                    }}
                    maskColor="rgba(15, 23, 42, 0.8)"
                />
                <Panel position="top-right" className="bg-slate-800/90 backdrop-blur-sm border border-white/10 rounded-lg p-3 m-4 flex flex-col gap-4 min-w-[200px]">
                    <div className="flex justify-end border-b border-white/10 pb-3">
                        {treeData?.id ? <ExportTreeDialog treeId={treeData.id} rfInstance={rfInstance} /> : null}
                    </div>
                    <div className="text-xs text-gray-400 space-y-1">
                        <p>💡 <strong>Mẹo:</strong></p>
                        <p>• Click vào node để xem chi tiết</p>
                        <p>• Click "Mở rộng" để xem con cái</p>
                        <p>• Kéo thả để di chuyển</p>
                        <p>• Cuộn chuột để zoom</p>
                    </div>
                </Panel>
            </ReactFlow>
        </div>
    );
}
