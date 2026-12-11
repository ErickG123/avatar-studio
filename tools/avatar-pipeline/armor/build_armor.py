import math
import bpy


def _extract_conformed_shell(body, name, material, predicate, thickness=0.008):
    shell_mesh = body.data.copy()
    shell = bpy.data.objects.new(name, shell_mesh)
    bpy.context.collection.objects.link(shell)
    shell.data.materials.clear()
    shell.data.materials.append(material)

    bpy.context.view_layer.objects.active = shell
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")

    for poly in shell.data.polygons:
        poly.material_index = 0
        poly.select = not predicate(poly.center)

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.delete(type="FACE")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.delete_loose()
    bpy.ops.object.mode_set(mode="OBJECT")

    if len(shell.data.polygons) == 0:
        bpy.data.objects.remove(shell, do_unlink=True)
        return None

    solid = shell.modifiers.new(name="Solidify", type="SOLIDIFY")
    solid.thickness = thickness
    solid.offset = 1.0
    solid.use_rim = True

    sub = shell.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1

    bpy.ops.object.select_all(action="DESELECT")
    shell.select_set(True)
    bpy.context.view_layer.objects.active = shell
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.shade_smooth()
    return shell


def build_conformed_armor_accents(body, mats):
    """
    Creates conformed chest/pelvis/deltoid armor shells (Solidify + Subsurf),
    white collar rim, and metallic bicep/elbow/wrist rings.
    """
    accents = []

    chest = _extract_conformed_shell(
        body,
        "Zeca_ChestPlate",
        mats["blueArmor"],
        lambda c: 1.24 + 0.045 * min(1.0, abs(c.x) / 0.16) < c.z < 1.445
        and abs(c.x) < 0.165
        and c.y < 0.08,
        thickness=0.0085,
    )
    if chest:
        accents.append(chest)

    pelvis = _extract_conformed_shell(
        body,
        "Zeca_PelvisShell",
        mats["blueArmor"],
        lambda c: 0.875 < c.z < 0.995
        and abs(c.x) < 0.175
        and not (c.y < -0.04 and abs(c.x) < 0.072 and c.z < 0.945),
        thickness=0.0075,
    )
    if pelvis:
        accents.append(pelvis)

    for side, suffix in ((1, "L"), (-1, "R")):
        deltoid = _extract_conformed_shell(
            body,
            f"Zeca_Deltoid_{suffix}",
            mats["whiteArmor"],
            lambda c, s=side: 1.345 < c.z < 1.47 and 0.155 < s * c.x < 0.235,
            thickness=0.0075,
        )
        if deltoid:
            accents.append(deltoid)

    collar = _extract_conformed_shell(
        body,
        "Zeca_NeckCollar",
        mats["blueArmor"],
        lambda c: 1.442 < c.z < 1.495 and abs(c.x) < 0.095,
        thickness=0.008,
    )
    if collar:
        accents.append(collar)

    # 1. White ceramic collar rim around base of neck (z ~ 1.455)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.088,
        minor_radius=0.014,
        major_segments=36,
        minor_segments=14,
        location=(0.0, 0.0, 1.455),
    )
    collar_rim = bpy.context.active_object
    collar_rim.name = "Zeca_CollarRim"
    collar_rim.scale = (1.06, 0.92, 1.0)
    collar_rim.data.materials.append(mats["whiteArmor"])
    bpy.ops.object.shade_smooth()
    accents.append(collar_rim)

    # 2. Conformed blue metallic arm & wrist cuffs sliced perpendicular to the A-pose arm axis
    # Arm axis from shoulder (s*0.19, 0, 1.42) to wrist (s*0.36, 0, 0.92)
    band_specs = [
        ("Zeca_BicepRing", 0.13, 0.165),
        ("Zeca_ElbowRing", 0.25, 0.285),
        ("Zeca_WristCuff", 0.43, 0.47),
    ]
    for base_name, t_min, t_max in band_specs:
        for side, suffix in ((1, "L"), (-1, "R")):
            ax_x = side * 0.17
            ax_z = -0.50
            ax_len = math.hypot(ax_x, ax_z)
            ux, uz = ax_x / ax_len, ax_z / ax_len

            def _arm_band(c, s=side, u_x=ux, u_z=uz, tmin=t_min, tmax=t_max):
                if s * c.x < 0.185:
                    return False
                t = (c.x - s * 0.19) * u_x + (c.z - 1.42) * u_z
                return tmin < t < tmax

            band = _extract_conformed_shell(
                body,
                f"{base_name}_{suffix}",
                mats["blueArmor"],
                _arm_band,
                thickness=0.006,
            )
            if band:
                accents.append(band)

    return accents
