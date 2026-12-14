"""Builds the hireox coin: a steel disc with the letter from components/site/Logo.tsx cut right through it.

Run it from web/ after changing the letter:
    npm run build:coin

It writes components/coin/coin.bin (what the site draws) and, with --preview <png>, a Cycles picture to look at.
coin.bin is little-endian: uint16 vertex count, uint16 index count, then 8 bytes a vertex (position as three int16
in units of 1/30000 radius, then ambient light 0-255, then a spare byte), 4 bytes a normal (three int8 and a spare),
then the uint16 indices.
"""
import math
import random
import re
import struct
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import interpolate_bezier

WEB = Path(__file__).resolve().parents[2]
LOGO = (WEB / "components/site/Logo.tsx").read_text()
# The letter's place in the coin and the pen's width, shared with the flat logo so the two line up.
CENTRE_X, CENTRE_Y, RADIUS_IN_LETTER_UNITS, PEN = (
    float(re.search(rf"\b{name}: ([\d.]+)", LOGO).group(1)) for name in ("cx", "cy", "r", "pen"))
HALF_THICK = 0.1
BEVEL = 0.022
CURVE_STEPS = 24
INK_BLEND = 0.05
GRID = 0.01
GRID_REACH = 0.96
TOLERANCE = 0.0008
RIM_STEPS = 128


def strokes():
    paths = re.findall(r'"(M[^"]+)"', LOGO)
    assert len(paths) == 3, "Logo.tsx should hold three strokes"
    for path in paths:
        numbers = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", path)]
        points = [Vector(((numbers[i] - CENTRE_X) / RADIUS_IN_LETTER_UNITS,
                          -(numbers[i + 1] - CENTRE_Y) / RADIUS_IN_LETTER_UNITS, 0))
                  for i in range(0, len(numbers), 2)]
        line = [points[0]]
        for i in range(1, len(points), 3):
            line += interpolate_bezier(points[i - 1], points[i], points[i + 1], points[i + 2], CURVE_STEPS + 1)[1:]
        yield line


def ink(point, lines):
    """Distance from the edge of the pen line, below zero inside it. Strokes melt together where they meet, as ink does."""
    value = None
    for line in lines:
        nearest = min(closest_on_segment(point, a, b) for a, b in zip(line, line[1:])) - PEN / 2 / RADIUS_IN_LETTER_UNITS
        if value is None:
            value = nearest
        else:
            h = max(INK_BLEND - abs(value - nearest), 0) / INK_BLEND
            value = min(value, nearest) - h * h * INK_BLEND / 4
    return value


def closest_on_segment(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - a - ab * t).length


def outline_of_letter():
    """Follows the zero line of ink() over a fine grid, then drops the points a straight line can do without."""
    lines = [[p.to_2d() for p in line] for line in strokes()]
    n = round(2 * GRID_REACH / GRID)
    at = [[Vector((-GRID_REACH + i * GRID, -GRID_REACH + j * GRID)) for j in range(n + 1)] for i in range(n + 1)]
    value = [[ink(at[i][j], lines) for j in range(n + 1)] for i in range(n + 1)]
    links = {}

    def cross(i, j, k, m):
        a, b = value[i][j], value[k][m]
        return (min((i, j), (k, m)), max((i, j), (k, m))), at[i][j].lerp(at[k][m], a / (a - b))

    places = {}
    for i in range(n):
        for j in range(n):
            corners = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            cuts = []
            for (p, q) in zip(corners, corners[1:] + corners[:1]):
                if (value[p[0]][p[1]] < 0) != (value[q[0]][q[1]] < 0):
                    key, place = cross(*p, *q)
                    places[key] = place
                    cuts.append(key)
            assert len(cuts) in (0, 2), "two edges pass through one grid square; make GRID smaller"
            if cuts:
                links.setdefault(cuts[0], []).append(cuts[1])
                links.setdefault(cuts[1], []).append(cuts[0])

    start = next(iter(links))
    loop, before, here = [start], None, start
    while True:
        onward = links[here][0] if links[here][0] != before else links[here][1]
        if onward == start:
            break
        loop.append(onward)
        before, here = here, onward
    assert len(loop) == len(links), "the letter closes round an island, which would fall out of a real coin"
    points = [places[key] for key in loop]
    half = len(points) // 2
    return simplify(points[:half + 1])[:-1] + simplify(points[half:] + points[:1])[:-1]


def simplify(points):
    if len(points) < 3:
        return points
    distances = [closest_on_segment(p, points[0], points[-1]) for p in points]
    worst = max(range(len(points)), key=distances.__getitem__)
    if distances[worst] < TOLERANCE:
        return [points[0], points[-1]]
    return simplify(points[:worst + 1])[:-1] + simplify(points[worst:])


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    curve = bpy.data.curves.new("coin", "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    curve.extrude = HALF_THICK - BEVEL
    curve.bevel_depth = BEVEL
    curve.bevel_resolution = 1
    curve.offset = -BEVEL
    ring = [(math.cos(2 * math.pi * i / RIM_STEPS), math.sin(2 * math.pi * i / RIM_STEPS)) for i in range(RIM_STEPS)]
    for outline in (ring, outline_of_letter()):
        spline = curve.splines.new("POLY")
        spline.points.add(len(outline) - 1)
        for point, (x, y) in zip(spline.points, outline):
            point.co = (x, y, 0, 1)
        spline.use_cyclic_u = True
    shape = bpy.data.objects.new("coin", curve)
    bpy.context.collection.objects.link(shape)
    bpy.context.view_layer.update()
    coin = bpy.data.objects.new("coin", bpy.data.meshes.new_from_object(shape.evaluated_get(bpy.context.evaluated_depsgraph_get())))
    bpy.data.objects.remove(shape)
    bpy.context.collection.objects.link(coin)

    bm = bmesh.new()
    bm.from_mesh(coin.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004)
    bmesh.ops.dissolve_degenerate(bm, dist=0.0002, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    open_edges = sum(1 for e in bm.edges if len(e.link_faces) != 2)
    bm.to_mesh(coin.data)
    bm.free()
    pieces = count_pieces(coin.data)
    assert pieces == 1 and open_edges == 0, f"{pieces} pieces, {open_edges} open edges"
    for polygon in coin.data.polygons:
        polygon.use_smooth = True
    coin.data.set_sharp_from_angle(angle=math.radians(50))
    bpy.context.view_layer.objects.active = coin
    modifier = coin.modifiers.new("normals", "WEIGHTED_NORMAL")
    modifier.keep_sharp = True
    modifier.weight = 80
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    return coin


def count_pieces(mesh):
    parent = list(range(len(mesh.vertices)))

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for edge in mesh.edges:
        parent[root(edge.vertices[0])] = root(edge.vertices[1])
    return len({root(i) for i in range(len(parent))})


def ambient(tree, point, normal, rays):
    """How much of the sky this point sees: 1 on the open faces, darker inside the cut."""
    side = normal.orthogonal().normalized()
    other = normal.cross(side)
    seen = 0
    for x, y, z in rays:
        direction = side * x + other * y + normal * z
        if tree.ray_cast(point + normal * 0.002, direction, 2.0)[0] is None:
            seen += 1
    return seen / len(rays)


def write(coin, path):
    mesh = coin.data
    mesh.calc_loop_triangles()
    tree = BVHTree.FromPolygons([v.co for v in mesh.vertices], [p.vertices for p in mesh.polygons])
    random.seed(7)
    rays = []
    for _ in range(160):
        u, a = random.random(), random.random() * 2 * math.pi
        rays.append((math.sqrt(u) * math.cos(a), math.sqrt(u) * math.sin(a), math.sqrt(1 - u)))

    seen, vertices, indices = {}, [], []
    for triangle in mesh.loop_triangles:
        for loop in triangle.loops:
            at = mesh.vertices[mesh.loops[loop].vertex_index].co
            # The two faces are flat. Rounding their edges' normals into them shows as streaks.
            normal = triangle.normal if abs(triangle.normal.z) > 0.999 else mesh.corner_normals[loop].vector
            key = (*(round(c * 30000) for c in at), *(round(c * 127) for c in normal))
            if key not in seen:
                seen[key] = len(vertices)
                light = round(255 * ambient(tree, at, normal.normalized(), rays))
                vertices.append(struct.pack("<3hBx3bx", *key[:3], light, *key[3:]))
            indices.append(seen[key])
    assert len(vertices) < 65536
    path.write_bytes(struct.pack("<HH", len(vertices), len(indices)) + b"".join(vertices) + struct.pack(f"<{len(indices)}H", *indices))
    print(f"{path.name}: {len(vertices)} vertices, {len(indices) // 3} triangles, {path.stat().st_size} bytes")


def preview(coin, out):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.render.resolution_x = scene.render.resolution_y = 560
    scene.render.filepath = str(out)
    material = bpy.data.materials.new("steel")
    material.use_nodes = True
    shader = material.node_tree.nodes["Principled BSDF"]
    shader.inputs["Metallic"].default_value = 1
    shader.inputs["Roughness"].default_value = 0.28
    shader.inputs["Base Color"].default_value = (0.75, 0.75, 0.74, 1)
    coin.data.materials.clear()
    coin.data.materials.append(material)
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.02, 0.022, 1)
    scene.world = world
    for at, power, size in (((-3, 2, 4), 260, 3), ((3, 3, 1), 120, 1.5), ((0, -4, 3), 60, 4)):
        light = bpy.data.lights.new("l", "AREA")
        light.energy, light.size = power, size
        lamp = bpy.data.objects.new("l", light)
        lamp.location = at
        lamp.rotation_euler = (-Vector(at)).to_track_quat("-Z", "Y").to_euler()
        bpy.context.collection.objects.link(lamp)
    camera = bpy.data.objects.new("c", bpy.data.cameras.new("c"))
    camera.data.lens = 85
    camera.location = (0, 0, 6)
    bpy.context.collection.objects.link(camera)
    scene.camera = camera
    coin.rotation_euler = (math.radians(-18), math.radians(32), 0)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    arguments = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    made = build()
    write(made, WEB / "components/coin/coin.bin")
    if "--preview" in arguments:
        preview(made, arguments[arguments.index("--preview") + 1])
