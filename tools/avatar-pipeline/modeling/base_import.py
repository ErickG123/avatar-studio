import os
import bpy


def import_stylized_base(root_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    blend_path = os.path.join(
        root_dir,
        "assets-source",
        "base-meshes",
        "human-base-meshes",
        "human-base-meshes-bundle-v1.4.1",
        "human_base_meshes_bundle.blend",
    )
    target_names = [
        "GEO-body_male_stylized",
        "GEO-body_male_stylized.eye.L",
        "GEO-body_male_stylized.eye.R",
    ]
    with bpy.data.libraries.load(blend_path, link=False) as (data_from, data_to):
        data_to.objects = [n for n in data_from.objects if n in target_names]

    body_offset = data_to.objects[0].location.copy() if data_to.objects else None
    for obj in data_to.objects:
        if obj is not None:
            bpy.context.collection.objects.link(obj)
            if body_offset is not None:
                obj.location = obj.location - body_offset

    bpy.context.view_layer.update()
    body = bpy.data.objects["GEO-body_male_stylized"]
    eye_l = bpy.data.objects["GEO-body_male_stylized.eye.L"]
    eye_r = bpy.data.objects["GEO-body_male_stylized.eye.R"]

    # Center body on X=0 and keep eyes locked to their sockets, then bake transforms
    center_offset = body.location.copy()
    for o in (body, eye_l, eye_r):
        o.location = o.location - center_offset

    bpy.ops.object.select_all(action="DESELECT")
    for o in (body, eye_l, eye_r):
        o.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Normalize height to 1.82m around origin
    h = body.dimensions.z
    if h > 0.1:
        scale = 1.82 / h
        for o in (body, eye_l, eye_r):
            o.scale = (scale, scale, scale)
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.select_all(action="DESELECT")
        for o in (body, eye_l, eye_r):
            o.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    return body, eye_l, eye_r


def stylize_zeca_body_and_face(body, eye_l, eye_r, mats):
    """
    Assigns suit/skin materials by anatomical region on the continuous CC0 stylized mesh
    and applies subtle youthful facial sculpting + friendly asymmetric smile.
    """
    body.data.materials.clear()
    body.data.materials.append(mats["skin"])       # 0
    body.data.materials.append(mats["whiteArmor"]) # 1
    body.data.materials.append(mats["blueArmor"])  # 2
    body.data.materials.append(mats["deepBlue"])   # 3

    min_z = min(v.co.z for v in body.data.vertices)
    max_z = max(v.co.z for v in body.data.vertices)
    height = max_z - min_z

    # Center eye meshes at their geometric bounds, then place cleanly inside sockets
    for o in (eye_l, eye_r):
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
        o.location = (0.0, 0.0, 0.0)
        o.rotation_euler = (0.0, 0.0, 0.0)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Shift body so feet sit at z = 0
    for v in body.data.vertices:
        v.co.z -= min_z

    # Place eyes cleanly inside sockets at realistic stylized eyeball scale
    eye_l.location = (0.0423, -0.105, 1.643)
    eye_r.location = (-0.0423, -0.105, 1.643)
    eye_l.scale = (0.54, 0.54, 0.54)
    eye_r.scale = (0.54, 0.54, 0.54)
    bpy.ops.object.select_all(action="DESELECT")
    for o in (eye_l, eye_r):
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Subtle youthful Zeca proportions: slightly broader shoulders, friendlier smile curve
    for v in body.data.vertices:
        z = v.co.z
        x = v.co.x
        y = v.co.y
        # Slightly broader chest/shoulders
        if 1.15 < z < 1.50:
            v.co.x *= 1.05
        # Friendly subtle asymmetric smile on mouth corners (head is ~1.52..1.82)
        if 1.56 < z < 1.62 and y < -0.06 and 0.015 < abs(x) < 0.045:
            lift = 0.0045 if x < 0 else 0.0032
            v.co.z += lift

    # Assign clean material slots per polygon (skin above collar, white ceramic suit, boots)
    # Conformed blue metallic collar/chest/pelvis/arm shells are generated separately with Solidify + Subsurf
    for poly in body.data.polygons:
        c = poly.center
        z = c.z
        if z > 1.485:
            poly.material_index = 0
        elif z <= 0.13:
            poly.material_index = 1 if c.y < -0.055 else 3
        else:
            poly.material_index = 1

    bpy.context.view_layer.objects.active = body
    bpy.ops.object.shade_smooth()
    return height
