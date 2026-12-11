import bpy
from mathutils import Vector


def _create_tapered_lock(name, points, mat, base_radius=0.022):
    curve_data = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.resolution_u = 16
    curve_data.bevel_depth = base_radius
    curve_data.bevel_resolution = 4
    curve_data.use_fill_caps = True

    spline = curve_data.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    radii = [0.65, 1.0, 0.85, 0.22]
    for i, pt in enumerate(points):
        bp = spline.bezier_points[i]
        bp.co = Vector(pt)
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
        bp.radius = radii[min(i, len(radii) - 1)]

    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mesh_obj = bpy.context.active_object
    mesh_obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return mesh_obj


def build_zeca_hair_and_brows(body, mats):
    """
    Constructs Zeca's cohesive dark-brown hair cap + sculpted swept quiff locks
    and thick, arched brown eyebrows anchored to the head of GEO-body_male_stylized.
    """
    objects = []

    # 1. Fitted scalp & back-head cap duplicated from upper/back head faces of the base mesh
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.duplicate()
    cap = bpy.context.active_object
    cap.name = "Zeca_HairCap"

    # Keep only scalp/back-of-head vertices (exclude ears)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    for v in cap.data.vertices:
        keep = (v.co.z > 1.715 and v.co.y > -0.095) or (
            v.co.z > 1.665 and v.co.y > 0.025 and abs(v.co.x) < 0.082
        )
        v.select = not keep
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.delete(type="VERT")
    bpy.ops.object.mode_set(mode="OBJECT")

    solid = cap.modifiers.new(name="Solidify", type="SOLIDIFY")
    solid.thickness = 0.014
    solid.offset = 1.0
    sub = cap.modifiers.new(name="Subsurf", type="SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = cap
    bpy.ops.object.modifier_apply(modifier="Solidify")
    bpy.ops.object.modifier_apply(modifier="Subsurf")
    cap.data.materials.clear()
    cap.data.materials.append(mats["hair"])
    bpy.ops.object.shade_smooth()
    objects.append(cap)

    # 2. Sculpted swept-quiff wave locks across the crown (flowing up, back, and laterally)
    lock_specs = [
        [(-0.07, -0.075, 1.73), (-0.04, -0.09, 1.79), (0.02, -0.03, 1.835), (0.06, 0.05, 1.79)],
        [(-0.035, -0.085, 1.735), (0.0, -0.095, 1.805), (0.045, -0.03, 1.845), (0.075, 0.055, 1.795)],
        [(0.0, -0.09, 1.738), (0.035, -0.092, 1.815), (0.07, -0.025, 1.848), (0.085, 0.06, 1.79)],
        [(0.035, -0.085, 1.732), (0.065, -0.082, 1.802), (0.088, -0.02, 1.832), (0.092, 0.06, 1.78)],
        [(0.068, -0.075, 1.724), (0.09, -0.065, 1.785), (0.098, -0.01, 1.81), (0.095, 0.055, 1.768)],
        [(-0.088, -0.055, 1.72), (-0.096, -0.03, 1.775), (-0.075, 0.03, 1.815), (-0.03, 0.08, 1.78)],
    ]
    for i, pts in enumerate(lock_specs):
        mat = mats["hairHighlight"] if i % 3 == 1 else mats["hair"]
        objects.append(_create_tapered_lock(f"Zeca_HairLock_{i+1}", pts, mat, 0.024))

    # 3. Thick, expressive dark-brown eyebrows hugging the brow ridge (y ~ -0.147)
    for side, suffix in ((1, "L"), (-1, "R")):
        pts = [
            (side * 0.015, -0.146, 1.674),
            (side * 0.032, -0.144, 1.682),
            (side * 0.052, -0.135, 1.680),
            (side * 0.068, -0.120, 1.671),
        ]
        brow = _create_tapered_lock(f"Zeca_Brow_{suffix}", pts, mats["hair"], 0.0075)
        sw = brow.modifiers.new(name="Shrinkwrap", type="SHRINKWRAP")
        sw.target = body
        sw.wrap_method = "NEAREST_SURFACEPOINT"
        sw.offset = 0.0045
        bpy.context.view_layer.objects.active = brow
        bpy.ops.object.modifier_apply(modifier="Shrinkwrap")
        objects.append(brow)

    return objects
