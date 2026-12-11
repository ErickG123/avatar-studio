import json
import os
import sys
import bpy

ROOT = os.environ.get("AF_PROJECT_ROOT", os.getcwd())
sys.path.insert(0, os.path.join(ROOT, "tools", "avatar-pipeline"))

from modeling.base_import import import_stylized_base, stylize_zeca_body_and_face
from materials.build_materials import build_zeca_materials
from armor.build_armor import build_conformed_armor_accents
from hair.sculpt_hair import build_zeca_hair_and_brows
from rigging.build_rig_and_morphs import build_zeca_armature_and_morphs


def main():
    cfg_path = os.path.join(ROOT, "tools", "avatar-pipeline", "configurations", "zeca_v3_config.json")
    with open(cfg_path, "r", encoding="utf-8") as f:
        config = json.load(f)

    body, eye_l, eye_r = import_stylized_base(ROOT)
    mats = build_zeca_materials(config)
    stylize_zeca_body_and_face(body, eye_l, eye_r, mats)

    for eye in (eye_l, eye_r):
        eye.data.materials.clear()
        eye.data.materials.append(mats["eye"])
        # Orient eye UV/front forward (-Y in Blender)
        bpy.context.view_layer.objects.active = eye
        bpy.ops.object.shade_smooth()

    accents = build_conformed_armor_accents(body, mats)
    hair_objs = build_zeca_hair_and_brows(body, mats)
    build_zeca_armature_and_morphs(body, eye_l, eye_r, accents + hair_objs)

    out_blend = os.path.join(ROOT, "assets-source", "zeca-v3.blend")
    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    print(f"Saved Zeca V3 blend -> {out_blend}")


if __name__ == "__main__":
    main()
