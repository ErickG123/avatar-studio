import math
import bpy
from mathutils import Vector


def _add_bone(arm_data, name, head, tail, parent_name=None):
    bone = arm_data.edit_bones.new(name)
    bone.head = Vector(head)
    bone.tail = Vector(tail)
    if parent_name:
        bone.parent = arm_data.edit_bones[parent_name]
    return bone


def build_zeca_armature_and_morphs(body, eye_l, eye_r, extra_objects):
    """
    Creates the canonical Bone | * Armature matching GEO-body_male_stylized,
    binds all meshes with smooth skinning, and adds facial Shape Keys.
    """
    # 1. Add facial Shape Keys on body before parenting
    body.shape_key_add(name="Basis", from_mix=False)
    specs = {
        "blinkLeft": lambda v: (0.0, 0.0, -0.014) if (v.co.x > 0.01 and 1.665 < v.co.z < 1.695 and v.co.y < -0.07) else (0.0, 0.0, 0.0),
        "blinkRight": lambda v: (0.0, 0.0, -0.014) if (v.co.x < -0.01 and 1.665 < v.co.z < 1.695 and v.co.y < -0.07) else (0.0, 0.0, 0.0),
        "jawOpen": lambda v: (0.0, 0.004, -0.022) if (1.53 < v.co.z < 1.605 and v.co.y < -0.03) else (0.0, 0.0, 0.0),
        "mouthSmileLeft": lambda v: (0.004, 0.004, 0.008) if (0.015 < v.co.x < 0.05 and 1.58 < v.co.z < 1.62 and v.co.y < -0.06) else (0.0, 0.0, 0.0),
        "mouthSmileRight": lambda v: (-0.004, 0.004, 0.008) if (-0.05 < v.co.x < -0.015 and 1.58 < v.co.z < 1.62 and v.co.y < -0.06) else (0.0, 0.0, 0.0),
        "browInnerUp": lambda v: (0.0, 0.0, 0.008) if (abs(v.co.x) < 0.04 and 1.69 < v.co.z < 1.725 and v.co.y < -0.07) else (0.0, 0.0, 0.0),
    }
    for sk_name, fn in specs.items():
        sk = body.shape_key_add(name=sk_name, from_mix=False)
        for i, v in enumerate(body.data.vertices):
            dx, dy, dz = fn(v)
            sk.data[i].co.x += dx
            sk.data[i].co.y += dy
            sk.data[i].co.z += dz

    # 2. Build Armature with canonical Bone | * identifiers
    arm_data = bpy.data.armatures.new("Zeca_V3_Armature")
    arm_obj = bpy.data.objects.new("Zeca_V3_Rig", arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj

    bpy.ops.object.mode_set(mode="EDIT")
    _add_bone(arm_data, "Bone | hips", (0, 0, 0.90), (0, 0, 1.02))
    _add_bone(arm_data, "Bone | spine", (0, 0, 1.02), (0, 0, 1.22), "Bone | hips")
    _add_bone(arm_data, "Bone | chest", (0, 0, 1.22), (0, 0, 1.44), "Bone | spine")
    _add_bone(arm_data, "Bone | neck", (0, 0, 1.44), (0, 0, 1.54), "Bone | chest")
    _add_bone(arm_data, "Bone | head", (0, 0, 1.54), (0, 0, 1.82), "Bone | neck")

    for side, lr in ((1, "Left"), (-1, "Right")):
        _add_bone(arm_data, f"Bone | clavicle{lr}", (side * 0.04, 0, 1.40), (side * 0.19, 0, 1.42), "Bone | chest")
        _add_bone(arm_data, f"Bone | upperArm{lr}", (side * 0.19, 0, 1.42), (side * 0.28, 0, 1.17), f"Bone | clavicle{lr}")
        _add_bone(arm_data, f"Bone | lowerArm{lr}", (side * 0.28, 0, 1.17), (side * 0.36, 0, 0.92), f"Bone | upperArm{lr}")
        _add_bone(arm_data, f"Bone | hand{lr}", (side * 0.36, 0, 0.92), (side * 0.39, 0, 0.80), f"Bone | lowerArm{lr}")

        # 5 articulated finger chains per hand
        finger_offsets = [
            ("thumb", 0.03, -0.02, 0.90, 0.04),
            ("index", 0.02, -0.015, 0.83, 0.05),
            ("middle", 0.025, 0.0, 0.825, 0.055),
            ("ring", 0.03, 0.015, 0.83, 0.05),
            ("little", 0.032, 0.028, 0.84, 0.04),
        ]
        for fname, fx, fy, fz, flen in finger_offsets:
            p0 = (side * (0.36 + fx), fy, fz)
            p1 = (side * (0.36 + fx + 0.01), fy, fz - flen * 0.45)
            p2 = (side * (0.36 + fx + 0.015), fy, fz - flen * 0.85)
            p3 = (side * (0.36 + fx + 0.02), fy, fz - flen)
            if fname == "thumb":
                _add_bone(arm_data, f"Bone | thumbMetacarpal{lr}", p0, p1, f"Bone | hand{lr}")
                _add_bone(arm_data, f"Bone | thumbProximal{lr}", p1, p2, f"Bone | thumbMetacarpal{lr}")
                _add_bone(arm_data, f"Bone | thumbDistal{lr}", p2, p3, f"Bone | thumbProximal{lr}")
            else:
                _add_bone(arm_data, f"Bone | {fname}Proximal{lr}", p0, p1, f"Bone | hand{lr}")
                _add_bone(arm_data, f"Bone | {fname}Intermediate{lr}", p1, p2, f"Bone | {fname}Proximal{lr}")
                _add_bone(arm_data, f"Bone | {fname}Distal{lr}", p2, p3, f"Bone | {fname}Intermediate{lr}")

        _add_bone(arm_data, f"Bone | thigh{lr}", (side * 0.095, 0, 0.90), (side * 0.10, 0, 0.48), "Bone | hips")
        _add_bone(arm_data, f"Bone | shin{lr}", (side * 0.10, 0, 0.48), (side * 0.10, 0, 0.08), f"Bone | thigh{lr}")
        _add_bone(arm_data, f"Bone | foot{lr}", (side * 0.10, 0, 0.08), (side * 0.10, -0.10, 0.02), f"Bone | shin{lr}")
        _add_bone(arm_data, f"Bone | toe{lr}", (side * 0.10, -0.10, 0.02), (side * 0.10, -0.17, 0.01), f"Bone | foot{lr}")

    bpy.ops.object.mode_set(mode="OBJECT")

    # 3. Bind body with automatic weights
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    arm_obj.select_set(True)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")

    def bind_rigid_to_bone(obj, bone_name):
        if obj.type != "MESH" or bone_name not in arm_obj.data.bones:
            return
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        vg = obj.vertex_groups.get(bone_name) or obj.vertex_groups.new(name=bone_name)
        all_verts = [v.index for v in obj.data.vertices]
        if all_verts:
            vg.add(all_verts, 1.0, "REPLACE")
        obj.parent = arm_obj
        obj.parent_type = "OBJECT"
        obj.matrix_parent_inverse.identity()
        mod = obj.modifiers.get("Armature") or obj.modifiers.new(name="Armature", type="ARMATURE")
        mod.object = arm_obj

    # Bind eyes, hair, brows, and collar/rings via 100%-weight vertex groups + Armature modifier
    head_bone_objs = [eye_l, eye_r] + [o for o in extra_objects if "Hair" in o.name or "Brow" in o.name]
    for obj in head_bone_objs:
        bind_rigid_to_bone(obj, "Bone | head")

    for obj in extra_objects:
        if obj in head_bone_objs:
            continue
        bone_name = "Bone | neck" if "Collar" in obj.name else "Bone | chest"
        if "Pelvis" in obj.name or "Hip" in obj.name:
            bone_name = "Bone | hips"
        elif "Deltoid" in obj.name or "Bicep" in obj.name:
            bone_name = "Bone | upperArmLeft" if obj.name.endswith("_L") else "Bone | upperArmRight"
        elif "Elbow" in obj.name or "Wrist" in obj.name:
            bone_name = "Bone | lowerArmLeft" if obj.name.endswith("_L") else "Bone | lowerArmRight"
        bind_rigid_to_bone(obj, bone_name)

    for obj in (body, eye_l, eye_r, *extra_objects):
        if obj.type == "MESH":
            bpy.ops.object.select_all(action="DESELECT")
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            if obj.data.has_custom_normals:
                bpy.ops.mesh.customdata_custom_splitnormals_clear()
            for poly in obj.data.polygons:
                poly.use_smooth = True

    return arm_obj
