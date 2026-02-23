/**
 * Type declarations for d3-hierarchy (v3.x)
 *
 * Minimal typing covering hierarchies and tree layouts used in FamilyTreeView.
 */
declare module 'd3-hierarchy' {
    interface HierarchyNode<Datum> {
        data: Datum;
        depth: number;
        height: number;
        parent: HierarchyNode<Datum> | null;
        children?: HierarchyNode<Datum>[];
        x?: number;
        y?: number;
        value?: number;

        each(callback: (node: HierarchyNode<Datum>) => void): this;
        eachAfter(callback: (node: HierarchyNode<Datum>) => void): this;
        eachBefore(callback: (node: HierarchyNode<Datum>) => void): this;
        descendants(): HierarchyNode<Datum>[];
        ancestors(): HierarchyNode<Datum>[];
        leaves(): HierarchyNode<Datum>[];
        links(): HierarchyLink<Datum>[];
        path(target: HierarchyNode<Datum>): HierarchyNode<Datum>[];
        sum(value: (d: Datum) => number): this;
        count(): this;
        sort(compare: (a: HierarchyNode<Datum>, b: HierarchyNode<Datum>) => number): this;
        copy(): HierarchyNode<Datum>;
    }

    interface HierarchyLink<Datum> {
        source: HierarchyNode<Datum>;
        target: HierarchyNode<Datum>;
    }

    function hierarchy<Datum>(
        data: Datum,
        children?: (d: Datum) => Datum[] | null | undefined,
    ): HierarchyNode<Datum>;

    interface TreeLayout<Datum> {
        (root: HierarchyNode<Datum>): HierarchyNode<Datum>;
        nodeSize(): [number, number];
        nodeSize(size: [number, number]): this;
        size(): [number, number];
        size(size: [number, number]): this;
        separation(): (a: HierarchyNode<Datum>, b: HierarchyNode<Datum>) => number;
        separation(separation: (a: HierarchyNode<Datum>, b: HierarchyNode<Datum>) => number): this;
    }

    function tree<Datum>(): TreeLayout<Datum>;
}
