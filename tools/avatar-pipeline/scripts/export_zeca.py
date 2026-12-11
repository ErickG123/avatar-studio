import json
import os
import bpy

ROOT = os.environ.get("AF_PROJECT_ROOT", os.getcwd())
blend_path = os.path.join(ROOT, "assets-source", "zeca-v3.blend")
out_dir = os.path.join(ROOT, "public", "assets", "avatars", "zeca", "v3")
os.makedirs(out_dir, exist_ok=True)
out_glb = os.path.join(out_dir, "zeca-v3.glb")

bpy.ops.wm.open_mainfile(filepath=blend_path)
bpy.ops.export_scene.gltf(
    filepath=out_glb,
    export_format="GLB",
    export_yup=True,
    export_apply=False,
    export_skins=True,
    export_morph=True,
    export_morph_normal=True,
    export_materials="EXPORT",
    export_texcoords=True,
    export_normals=True,
)

arm = bpy.data.objects.get("Zeca_V3_Rig")
body = bpy.data.objects.get("GEO-body_male_stylized")
bones = [b.name for b in arm.data.bones] if arm else []
shapes = [k.name for k in body.data.shape_keys.key_blocks] if body and body.data.shape_keys else []

with open(os.path.join(out_dir, "zeca-v3.manifest.json"), "w", encoding="utf-8") as f:
    json.dump({
        "id": "zeca-v3",
        "version": "3.0.0",
        "format": "glb",
        "sizeBytes": os.path.getsize(out_glb),
        "boneCount": len(bones),
        "shapeKeyCount": len(shapes),
    }, f, indent=2)

with open(os.path.join(out_dir, "zeca-v3.rig-map.json"), "w", encoding="utf-8") as f:
    json.dump({b.replace("Bone | ", ""): b for b in bones}, f, indent=2)

with open(os.path.join(out_dir, "zeca-v3.expression-map.json"), "w", encoding="utf-8") as f:
    json.dump({s: s for s in shapes if s != "Basis"}, f, indent=2)

print(f"Exported Zeca V3 GLB ({os.path.getsize(out_glb)} bytes) -> {out_glb}")
