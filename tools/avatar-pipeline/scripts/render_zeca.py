import math
import os
import bpy
from mathutils import Vector

ROOT = os.environ.get("AF_PROJECT_ROOT", os.getcwd())
blend_path = os.path.join(ROOT, "assets-source", "zeca-v3.blend")
shots_dir = os.path.join(ROOT, "docs", "reports", "screenshots")
os.makedirs(shots_dir, exist_ok=True)

bpy.ops.wm.open_mainfile(filepath=blend_path)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
scene.render.resolution_x = 1024
scene.render.resolution_y = 1024
scene.render.film_transparent = False

if not scene.world:
    scene.world = bpy.data.worlds.new("StudioWorld")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.08, 0.1, 0.14, 1.0)
    bg.inputs["Strength"].default_value = 0.8

def add_light(name, kind, loc, energy):
    ld = bpy.data.lights.new(name=name, type=kind)
    ld.energy = energy
    lo = bpy.data.objects.new(name=name, object_data=ld)
    lo.location = loc
    bpy.context.collection.objects.link(lo)
    return lo

add_light("Key", "AREA", (1.6, -2.2, 2.4), 180)
add_light("Fill", "AREA", (-1.8, -1.8, 1.8), 90)
add_light("Rim", "AREA", (0.0, 2.0, 2.2), 140)

cam_data = bpy.data.cameras.new("RenderCam")
cam = bpy.data.objects.new("RenderCam", cam_data)
bpy.context.collection.objects.link(cam)
scene.camera = cam

def aim(pos, target):
    cam.location = Vector(pos)
    direction = Vector(target) - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

views = [
    ("AF-AUX-09-zeca-v3-front.png", (0.0, -3.1, 1.0), (0.0, 0.0, 0.95)),
    ("AF-AUX-09-zeca-v3-three-quarter.png", (1.8, -2.4, 1.15), (0.0, 0.0, 0.95)),
    ("AF-AUX-09-zeca-v3-face-closeup.png", (0.25, -0.78, 1.69), (0.0, -0.02, 1.66)),
    ("AF-AUX-09-zeca-v3-hair-closeup.png", (0.45, -0.68, 1.88), (0.0, 0.0, 1.74)),
]

for filename, pos, target in views:
    aim(pos, target)
    scene.render.filepath = os.path.join(shots_dir, filename)
    bpy.ops.render.render(write_still=True)

print("Rendered Zeca V3 studio views.")
