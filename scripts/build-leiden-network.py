"""Build the ODbL walking graph from an Overpass JSON response. See docs/WANDELNETWERK.md."""
import json
import sys
import math
from collections import defaultdict
from pathlib import Path

source = json.loads(Path(sys.argv[1]).read_bytes())
if source.get("remark"):
    raise ValueError(source["remark"])
coords = {}
adj = defaultdict(set)
positive = {"yes", "designated", "official", "permissive"}
roads = {"footway", "pedestrian", "path", "living_street", "residential", "unclassified", "steps", "service", "track", "tertiary", "secondary", "primary", "cycleway", "bridleway"}

def allowed(t):
    if t.get("access", "yes") not in positive and t.get("foot") not in positive:
        return False
    if t.get("foot", "yes") not in positive or t.get("fee") == "yes":
        return False
    if any(k in t for k in ("access:conditional", "foot:conditional", "opening_hours", "construction", "ford")):
        return False
    if t.get("indoor") == "yes" or t.get("oneway:foot") in ("yes", "-1"):
        return False
    if t.get("barrier") == "gate":
        return t.get("foot") in positive
    return t.get("barrier") in (None, "no", "bollard", "cycle_barrier", "kerb", "block", "swing_gate", "entrance")

for obj in source["elements"]:
    if obj["type"] != "node" or not allowed(obj.get("tags", {})):
        continue
    lng, lat = obj["lon"], obj["lat"]
    if 4.421 <= lng <= 4.565 and 52.119 <= lat <= 52.191:
        coords[obj["id"]] = (round(lng*100000)-449000, round(lat*100000)-5216000)

for obj in source["elements"]:
    if obj["type"] != "way":
        continue
    t = obj["tags"]
    h = t["highway"]
    if h not in roads or not allowed(t) or t.get("area") == "yes":
        continue
    if h in {"primary", "secondary", "bridleway", "track"} and t.get("foot") not in positive and t.get("sidewalk") not in ("both", "left", "right", "yes"):
        continue
    if h == "tertiary" and (t.get("sidewalk") == "no" or int(t.get("maxspeed", "50") if t.get("maxspeed", "50").isnumeric() else 50) > 50):
        continue
    if t.get("service") in {"driveway", "drive-through", "parking_aisle", "emergency_access"} or t.get("sidewalk") == "separate":
        continue
    if t.get("conveying") in ("forward","backward"):
        continue
    for a, b in zip(obj["nodes"], obj["nodes"][1:]):
        if a in coords and b in coords and a != b:
            adj[a].add(b)
            adj[b].add(a)

# Keep the connected component containing the Waag, without joining disconnected paths.
root = min(adj, key=lambda n: coords[n][0]**2 + (coords[n][1]+67)**2)
stack, seen = [root], {root}
while stack:
    for x in adj[stack.pop()]:
        if x not in seen:
            stack.append(x)
            seen.add(x)
ids = {n: i for i, n in enumerate(sorted(seen))}
nodes = [v for n in ids for v in coords[n]]
edges = []
# Subdivide long segments so stops on a quay snap to their own bank, even mid-block.
for n in ids:
    for m in sorted(adj[n]):
        if m <= n:
            continue
        x, y = coords[n]
        dx, dy = coords[m][0]-x, coords[m][1]-y
        count = math.ceil(math.hypot(dx*.6844, dy*1.1127)/18)
        last = ids[n]
        for j in range(1, count):
            i = len(nodes)//2
            nodes.extend([round(x+dx*j/count), round(y+dy*j/count)])
            edges.extend([last, i])
            last = i
        edges.extend([last, ids[m]])
graph = dict(attribution="© OpenStreetMap contributors · https://www.openstreetmap.org/copyright",
             license="https://opendatacommons.org/licenses/odbl/1-0/",
             date=source["osm3s"]["timestamp_osm_base"], nodes=nodes, edges=edges)
dest = Path(__file__).resolve().parents[1] / "public/routing/leiden.json"
dest.write_bytes(json.dumps(graph, separators=(",",":")).encode())
print(len(nodes)//2, "nodes", len(edges)//2, "edges", dest.stat().st_size, "bytes")
