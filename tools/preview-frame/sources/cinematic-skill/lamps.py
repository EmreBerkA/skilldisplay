# lamps: two stern lanterns, lamplight in the great cabin's windows, one light amidships
def panes(ctr, right, up, w, h, nx, ny, k):
    """a leaded window: nx x ny small glowing quads with dark bars between, laid just over the painted window"""
    ctr, right, up = Vector(ctr), Vector(right).normalized(), Vector(up).normalized(); vs, fs = [], []
    for i in range(nx):
        for j in range(ny):
            for a, b in ((.1, .08), (.9, .08), (.9, .92), (.1, .92)):
                vs.append(ctr + right * w * ((i + a) / nx - .5) + up * h * ((j + b) / ny - .5))
            fs.append(range(len(vs) - 4, len(vs)))
    me = bpy.data.meshes.new('pane'); me.from_pydata(vs, [], [list(f) for f in fs]); o = bpy.data.objects.new('pane', me); link(o); o.parent = rig
    m = bpy.data.materials.new('pane'); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value = (0, 0, 0, 1)
    q.inputs['Emission Color'].default_value = (1, .36, .07, 1); q.inputs['Emission Strength'].default_value = k * .55; me.materials.append(m)
up = (0, .26, .965)
for x, k in ((-1.74, 1.6), (-.55, 2.6), (.55, 3), (1.74, 1.8)): panes((x, 17.32, 6.67), (1, 0, 0), up, .56, .74, 2, 3, k)
for x, k in ((-2.2, 3.4), (-.78, 5), (.78, 5), (2.22, 3.4)): panes((x, 16.80, 5.02), (1, 0, 0), up, .78, .98, 2, 3, k)
for sx in (-1, 1):
    for y in (15.66, 14.62): panes((sx * 3.86, y, 4.82), (0, 1, 0), (-.2 * sx, 0, .98), .62, 1.25, 2, 4, 3.6)
    lamp((sx * 1.9, 17.45, 10.05), 300, .1); glow((sx * 1.9, 17.45, 10.02), .24, 14); lamp((sx * 1.9, 18.1, 9.9), 60, .2); lamp((sx * 5.0, 15.2, 5.1), 70, .5)
lamp((0, 18.6, 5.6), 160, .8); lamp((0, 15.2, 6.9), 900, .3); lamp((0, 12.0, 6.4), 500, .3); lamp((0, -2, 5.4), 220, .15)
