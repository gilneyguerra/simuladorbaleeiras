import sys, trimesh
s = trimesh.load(sys.argv[1], force='scene')
lim = float(sys.argv[2]) if len(sys.argv) > 2 else 0
rows = []
for name in s.graph.nodes_geometry:
    T, g = s.graph[name]
    m = s.geometry[g].copy(); m.apply_transform(T)
    b = m.bounds
    rows.append((name, b))
for n, b in sorted(rows, key=lambda r: r[0]):
    print(f"{n:50s} x[{b[0][0]:6.2f},{b[1][0]:6.2f}] y[{b[0][1]:6.2f},{b[1][1]:6.2f}] z[{b[0][2]:6.2f},{b[1][2]:6.2f}]")
print('TOTAL', s.bounds)
