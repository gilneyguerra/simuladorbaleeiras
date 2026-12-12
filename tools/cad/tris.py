import sys, trimesh
s = trimesh.load(sys.argv[1], force='scene'); tot = 0; por = {}
for n in s.graph.nodes_geometry:
    T, gname = s.graph[n]; k = len(s.geometry[gname].faces); tot += k; top = n.split('/')[0]; por[top] = por.get(top, 0) + k
print(sys.argv[1], 'triangulos', tot); print(' '.join(f'{k}:{v}' for k, v in sorted(por.items())))
