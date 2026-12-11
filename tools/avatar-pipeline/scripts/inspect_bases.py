import os
import json
import bpy

root = os.environ.get("AF_PROJECT_ROOT", os.getcwd())
blend_path = os.path.join(
    root,
    "assets-source",
    "base-meshes",
    "human-base-meshes",
    "human-base-meshes-bundle-v1.4.1",
    "human_base_meshes_bundle.blend",
)

bpy.ops.wm.open_mainfile(filepath=blend_path)
report = []
for obj in bpy.data.objects:
    if obj.type == "MESH":
        dims = [round(v, 4) for v in obj.dimensions]
        mods = [m.type for m in obj.modifiers]
        report.append({
            "name": obj.name,
            "verts": len(obj.data.vertices),
            "polys": len(obj.data.polygons),
            "dims": dims,
            "modifiers": mods,
            "uvs": len(obj.data.uv_layers),
            "shapeKeys": len(obj.data.shape_keys.key_blocks) if obj.data.shape_keys else 0,
        })

out_path = os.path.join(root, "assets-source", "manifests", "base-meshes-inspection.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(report, f, indent=2)
print(f"Inspected {len(report)} meshes -> {out_path}")
for item in report:
    if "stylized" in item["name"].lower() or "realistic_body_male" in item["name"].lower() or "realistic_head" in item["name"].lower():
        print(item)
