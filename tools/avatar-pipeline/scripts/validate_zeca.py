import os
import sys
import bpy

ROOT = os.environ.get("AF_PROJECT_ROOT", os.getcwd())
glb_path = os.path.join(ROOT, "public", "assets", "avatars", "zeca", "v3", "zeca-v3.glb")

if not os.path.exists(glb_path) or os.path.getsize(glb_path) < 10000:
    print(f"ERROR: Missing or invalid GLB at {glb_path}", file=sys.stderr)
    sys.exit(1)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb_path)

armatures = [o for o in bpy.data.objects if o.type == "ARMATURE"]
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
bones = armatures[0].data.bones if armatures else []
shape_keys = sum(len(m.data.shape_keys.key_blocks) for m in meshes if m.data.shape_keys)

print(f"Validated GLB: {len(meshes)} meshes, {len(armatures)} armatures, {len(bones)} bones, {shape_keys} shape keys")
if not armatures or len(bones) < 40 or shape_keys < 5:
    print("ERROR: GLB validation failed missing bones or shape keys.", file=sys.stderr)
    sys.exit(1)
