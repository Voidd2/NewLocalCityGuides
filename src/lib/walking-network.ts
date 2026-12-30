import type { GeoPoint, RoutableItem } from "./route-engine";

type GraphData = { nodes: number[]; edges: number[]; date: string };
type Tree = { distances: Float64Array; previous: Int32Array; heap: number[]; costs: number[]; done: Uint8Array };
export type WalkingPath = { points: GeoPoint[]; meters: number; legs: number[] };

// ODbL extract produced by scripts/build-leiden-network.py. Positions stay on this device.
// Local equirectangular distances in metres for 0.00001° steps at 52.16° N.
const X = 0.6844,
  Y = 1.1127;
export class WalkingNetwork {
  private xy: number[];
  private roads: number[][];
  private trees = new Map<number, Tree>();
  private snaps = new WeakMap<GeoPoint, number>();
  constructor(data: GraphData) {
    this.xy = data.nodes;
    this.roads = Array.from({ length: this.xy.length / 2 }, () => []);
    for (let i = 0; i < data.edges.length; i += 2) {
      const a = data.edges[i],
        b = data.edges[i + 1];
      const cost = Math.hypot(
        (this.xy[2 * a] - this.xy[2 * b]) * X,
        (this.xy[2 * a + 1] - this.xy[2 * b + 1]) * Y,
      );
      this.roads[a].push(b, cost);
      this.roads[b].push(a, cost);
    }
  }

  point(id: number): GeoPoint {
    return { lng: (this.xy[2 * id] + 449000) / 1e5, lat: (this.xy[2 * id + 1] + 5216000) / 1e5 };
  }

  snap(p: GeoPoint) {
    const cached = this.snaps.get(p);
    if (cached !== undefined) return cached;
    const x = p.lng * 1e5 - 449000,
      y = p.lat * 1e5 - 5216000;
    let best = 125 ** 2,
      index = -1;
    for (let i = 0; i < this.xy.length; i += 2) {
      const dx = (this.xy[i] - x) * X;
      if (dx * dx > best) continue;
      const d = dx * dx + ((this.xy[i + 1] - y) * Y) ** 2;
      if (d < best) {
        best = d;
        index = i / 2;
      }
    }
    this.snaps.set(p, index);
    return index;
  }

  // One Dijkstra tree supplies all distances and street geometry from a stop.
  private tree(root: number, target: number) {
    let tree = this.trees.get(root);
    if (!tree) {
      const size = this.roads.length;
      const distances = new Float64Array(size).fill(Infinity);
      distances[root] = 0;
      tree = {
        distances,
        previous: new Int32Array(size).fill(-1),
        heap: [root],
        costs: [0],
        done: new Uint8Array(size),
      };
      if (this.trees.size >= 16) this.trees.delete(this.trees.keys().next().value!);
      this.trees.set(root, tree);
    }
    const { distances, previous, heap, costs, done } = tree;
    // Resume only until the requested node has a final distance.
    while (heap.length && !done[target]) {
      const id = heap[0],
        cost = costs[0];
      const last = heap.pop()!,
        lastCost = costs.pop()!;
      if (heap.length) {
        let i = 0;
        while (2 * i + 1 < heap.length) {
          let child = 2 * i + 1;
          if (child + 1 < heap.length && costs[child + 1] < costs[child]) child++;
          if (costs[child] >= lastCost) break;
          heap[i] = heap[child];
          costs[i] = costs[child];
          i = child;
        }
        heap[i] = last;
        costs[i] = lastCost;
      }
      if (cost > distances[id]) continue;
      done[id] = 1;
      const adj = this.roads[id];
      for (let j = 0; j < adj.length; j += 2) {
        const next = adj[j],
          candidate = cost + adj[j + 1];
        if (candidate >= distances[next]) continue;
        distances[next] = candidate;
        previous[next] = id;
        let pos = heap.length;
        while (pos > 0) {
          const parent = (pos - 1) >> 1;
          if (costs[parent] <= candidate) break;
          heap[pos] = heap[parent];
          costs[pos] = costs[parent];
          pos = parent;
        }
        heap[pos] = next;
        costs[pos] = candidate;
      }
    }
    return tree;
  }

  distance(from: number, to: number) {
    if (from < 0 || to < 0) return Infinity;
    if (from === to) return 0;
    const reverse = this.trees.get(to);
    return reverse?.done[from] ? reverse.distances[from] : this.tree(from, to).distances[to];
  }

  path(points: GeoPoint[]): WalkingPath | null {
    const nodes = points.map((p) => this.snap(p));
    if (nodes.length < 2 || nodes.includes(-1)) return null;
    const path: GeoPoint[] = [this.point(nodes[0])],
      legs: number[] = [];
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1],
        b = nodes[i];
      if (a === b) {
        legs.push(0);
        continue;
      }
      const { distances, previous } = this.tree(a, b);
      if (!Number.isFinite(distances[b])) return null;
      legs.push(distances[b]);
      const segment: GeoPoint[] = [];
      for (let cursor = b; cursor !== a; cursor = previous[cursor]) segment.push(this.point(cursor));
      path.push(...segment.reverse());
    }
    return { points: path, meters: legs.reduce((a, b) => a + b, 0), legs };
  }

  order<T extends RoutableItem>(items: T[], origin?: GeoPoint, loop = false): T[] | null {
    if (items.length < 2) return [...items];
    const keys = items.map((p) => (p.coords ? this.snap(p.coords) : -1));
    const start = origin ? this.snap(origin) : keys[0];
    if (start < 0 || keys.includes(-1)) return null;
    // Keep an explicit first stop. With GPS, anchor the closest stop via public ways.
    const dist = keys.map((k) => this.distance(start, k));
    const remaining = items.map((_, i) => i);
    const order = [remaining.splice(dist.indexOf(Math.min(...dist)), 1)[0]];
    const matrix = keys.map((a) => keys.map((b) => this.distance(a, b)));
    while (remaining.length) {
      const row = matrix[order[order.length - 1]];
      const best = remaining.reduce((a, b) => (row[a] <= row[b] ? a : b));
      order.push(remaining.splice(remaining.indexOf(best), 1)[0]);
    }
    improve(order, (a, b) => matrix[a][b], loop);
    return order.map((i) => items[i]);
  }
}

// 2-opt with a fixed first point. Only accept strictly shorter routes.
export function improve(order: number[], distance: (a: number, b: number) => number, loop: boolean) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 1; i < order.length - 1; i++) {
      for (let j = i + 1; j < order.length; j++) {
        const a = order[i - 1],
          b = order[i],
          c = order[j],
          d = order[j + 1] ?? (loop ? order[0] : undefined);
        if (
          distance(a, c) + (d === undefined ? 0 : distance(b, d)) + 0.1 <
          distance(a, b) + (d === undefined ? 0 : distance(c, d))
        ) {
          order.splice(i, j - i + 1, ...order.slice(i, j + 1).reverse());
          changed = true;
        }
      }
    }
  }
}
