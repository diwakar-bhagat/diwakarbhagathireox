"""Renders components/coin/studio.webp, the room the coin's steel mirrors. Run it from web/ with Blender 4.5:

    blender --background --factory-startup --python tools/coin/studio.py
"""
import math
from pathlib import Path

import bpy
from mathutils import Vector


def studio(out):
    """A polished ball in a dark room with three softboxes. Seen from the front, it tells the shader what steel facing
    any way reflects. The softboxes sit where bluorng's do: a bright one up and to the left, a dim one above, a tall
    one on the right. Their corners below are places on the ball, -1 to 1."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 256
    scene.cycles.use_denoising = False
    scene.render.resolution_x = scene.render.resolution_y = 256
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 90
    scene.render.filepath = str(out)
    world = bpy.data.worlds.new("room")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.017, 0.017, 0.0175, 1)
    scene.world = world

    def mirrored(x, y):
        normal = Vector((x, y, math.sqrt(max(0, 1 - x * x - y * y))))
        return 2 * normal.z * normal - Vector((0, 0, 1))

    def card(corners, strength, far=20):
        mesh = bpy.data.meshes.new("card")
        mesh.from_pydata([mirrored(x, y) * far for x, y in corners], [], [list(range(len(corners)))])
        obj = bpy.data.objects.new("card", mesh)
        glow = bpy.data.materials.new("glow")
        glow.use_nodes = True
        nodes = glow.node_tree.nodes
        nodes.clear()
        emit, end = nodes.new("ShaderNodeEmission"), nodes.new("ShaderNodeOutputMaterial")
        emit.inputs["Strength"].default_value = strength
        glow.node_tree.links.new(emit.outputs[0], end.inputs[0])
        mesh.materials.append(glow)
        scene.collection.objects.link(obj)

    card(((-0.35, 0.79), (-0.24, 0.54), (-0.51, 0.30), (-0.74, 0.44)), 1.0)
    card(((-0.21, 0.75), (0.19, 0.73), (0.12, 0.47), (-0.19, 0.48)), 0.30, 21)
    card(((0.73, 0.47), (0.86, 0.14), (0.85, -0.13), (0.67, -0.11), (0.66, 0.15), (0.55, 0.36)), 0.55)
    # The walls: soft light behind the cards, and a paler floor that the ball's lower edge picks up.
    for at, size, power in (((-9, 7, 1), 9, 2100), ((1, 11, -3), 10, 700), ((11, 1, -5), 8, 500), ((0, -10, -6), 12, 330)):
        lamp = bpy.data.lights.new("wall", "AREA")
        lamp.energy, lamp.size, lamp.shape = power, size, "DISK"
        wall = bpy.data.objects.new("wall", lamp)
        wall.location = at
        wall.rotation_euler = (-Vector(at)).to_track_quat("-Z", "Y").to_euler()
        wall.visible_camera = wall.visible_glossy = False
        scene.collection.objects.link(wall)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=256, ring_count=128, radius=1)
    ball = bpy.context.active_object
    for polygon in ball.data.polygons:
        polygon.use_smooth = True
    steel = bpy.data.materials.new("steel")
    steel.use_nodes = True
    shader = steel.node_tree.nodes["Principled BSDF"]
    shader.inputs["Metallic"].default_value = 0.72
    shader.inputs["Roughness"].default_value = 0.09
    shader.inputs["Base Color"].default_value = (0.93, 0.925, 0.91, 1)
    ball.data.materials.append(steel)
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 2
    camera.location = (0, 0, 5)
    scene.collection.objects.link(camera)
    scene.camera = camera
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    studio(Path(__file__).resolve().parents[2] / "components/coin/studio.webp")
