import math
import bpy


def hex_to_rgba(hex_color):
    h = hex_color.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    return (r ** 2.2, g ** 2.2, b ** 2.2, 1.0)


def make_principled(name, hex_color, metallic=0.0, roughness=0.5, coat=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = hex_to_rgba(hex_color)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def make_iris_material(name):
    img = bpy.data.images.new("Zeca_Iris_Tex", width=256, height=256, alpha=False)
    pixels = [0.0] * (256 * 256 * 4)
    cx = 128.0
    cy = 128.0
    for y in range(256):
        for x in range(256):
            dx = (x - cx) / 128.0
            dy = (y - cy) / 128.0
            r = math.sqrt(dx * dx + dy * dy)
            ang = math.atan2(dy, dx)
            idx = (y * 256 + x) * 4
            if r < 0.28:
                # Pupil
                pixels[idx : idx + 4] = [0.01, 0.02, 0.05, 1.0]
            elif r < 0.82:
                # Radial blue iris fibers
                fiber = 0.5 + 0.5 * math.sin(ang * 36.0 + math.sin(r * 12.0))
                t = (r - 0.28) / 0.54
                blue = 0.55 + 0.35 * (1.0 - t) + 0.1 * fiber
                green = 0.22 + 0.28 * (1.0 - t) + 0.08 * fiber
                red = 0.02 + 0.05 * fiber
                if r > 0.72:
                    # Dark limbal ring
                    shade = 1.0 - (r - 0.72) / 0.1 * 0.75
                    red *= shade
                    green *= shade
                    blue *= shade
                pixels[idx : idx + 4] = [red, green, blue, 1.0]
            else:
                # Sclera
                pixels[idx : idx + 4] = [0.95, 0.96, 0.98, 1.0]
    img.pixels = pixels
    img.pack()

    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    # Map eye Generated X/Z into front-facing iris UV centered at (0.5, 0.5)
    map_x = nt.nodes.new("ShaderNodeMapRange")
    map_x.inputs["From Min"].default_value = 0.22
    map_x.inputs["From Max"].default_value = 0.78
    map_z = nt.nodes.new("ShaderNodeMapRange")
    map_z.inputs["From Min"].default_value = 0.22
    map_z.inputs["From Max"].default_value = 0.78

    nt.links.new(tex_coord.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], map_x.inputs["Value"])
    nt.links.new(sep.outputs["Z"], map_z.inputs["Value"])
    nt.links.new(map_x.outputs["Result"], comb.inputs["X"])
    nt.links.new(map_z.outputs["Result"], comb.inputs["Y"])

    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "EXTEND"
    nt.links.new(comb.outputs["Vector"], tex.inputs["Vector"])
    if bsdf:
        bsdf.inputs["Roughness"].default_value = 0.12
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def build_zeca_materials(config):
    c = config["colors"]
    m = config["materials"]
    return {
        "whiteArmor": make_principled(
            "Zeca_WhiteArmor",
            c["whiteArmor"],
            m["whiteArmor"]["metallic"],
            m["whiteArmor"]["roughness"],
            m["whiteArmor"]["coatWeight"],
        ),
        "blueArmor": make_principled(
            "Zeca_BlueArmor",
            c["blueArmor"],
            m["blueArmor"]["metallic"],
            m["blueArmor"]["roughness"],
            m["blueArmor"]["coatWeight"],
        ),
        "deepBlue": make_principled("Zeca_DeepBlue", c["deepBlue"], 0.75, 0.28, 0.3),
        "skin": make_principled(
            "Zeca_Skin", c["skin"], m["skin"]["metallic"], m["skin"]["roughness"]
        ),
        "hair": make_principled(
            "Zeca_Hair", c["hair"], m["hair"]["metallic"], m["hair"]["roughness"]
        ),
        "hairHighlight": make_principled(
            "Zeca_HairHighlight", c["hairHighlight"], 0.0, 0.64
        ),
        "eye": make_iris_material("Zeca_EyeIris"),
        "mouth": make_principled("Zeca_Mouth", c["mouth"], 0.0, 0.52),
    }
