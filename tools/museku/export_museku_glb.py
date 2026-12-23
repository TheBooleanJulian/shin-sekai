"""Exports MUSEKU's Blender model (museku repo, instagram/oc/blender/v2/museku_v2.blend) as a GLB for the game.

Run with Blender 5.3 or the `bpy` 5.3 package:
    blender -b museku_v2.blend -P tools/museku/export_museku_glb.py -- public/models/museku/museku.glb
    python tools/museku/export_museku_glb.py path/to/museku_v2.blend public/models/museku/museku.glb

What it does to the scene, in memory only (the .blend file is not saved):
- keeps the character and her back-rig props, drops the studio, lights, cameras and the floating studio array;
- removes the inverted-hull outline shells (the game draws its own outline) and faces painted with the hidden material;
- applies the remaining modifiers in the current pose, so the GLB holds plain meshes with no rig;
- turns the cel-shader node trees into flat base colours or emission that glTF can carry (the game re-applies toon shading);
- bakes colour gradients (the twin tails, the irises) into vertex colours;
- replaces her built-in DSLR with an empty named Socket_Camera, so the game can hold the Accurova camera prop there.
Height stays as modelled: 1.0 from the soles to the top of the hair. The game scales her.
"""
import bpy, bmesh, sys, os, math
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
if len(argv) == 2:
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(argv[0]))
OUT = os.path.abspath(argv[-1])
scene = bpy.context.scene
scene.frame_set(1)

KEEP = {"Museku", "Museku_Props"}
DROP_PARTS = {"Prop_DSLR_D850"}
HIDDEN = {"Outline", "Invisible"}

# 1. The camera socket, where her DSLR was.
d850 = bpy.data.objects["Prop_DSLR_D850"]
dims = d850.dimensions.copy()
socket = bpy.data.objects.new("Socket_Camera", None)
scene.collection.objects.link(socket)
socket.matrix_world = d850.matrix_world.copy()
socket["bodyWidth"] = float(max(dims.x, dims.z))  # body width across the grip, in model units
socket["note"] = "Lens along local -Y in Blender (-Z in glTF after export conversion is handled by the game)"

# 2. Evaluate every kept mesh without its outline shell.
depsgraph = None
keep_meshes = []
for o in list(bpy.data.objects):
    in_keep = any(c.name in KEEP for c in o.users_collection)
    if o.type == "MESH" and in_keep and o.name not in DROP_PARTS:
        for m in list(o.modifiers):
            if m.type == "SOLIDIFY" and m.use_flip_normals:
                o.modifiers.remove(m)
        keep_meshes.append(o)
depsgraph = bpy.context.evaluated_depsgraph_get()
baked = []
for o in keep_meshes:
    ev = o.evaluated_get(depsgraph)
    mesh = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=depsgraph)
    baked.append((o.name, mesh, o.matrix_world.copy(), [s.material for s in o.material_slots]))

# 3. Clear the scene down to the baked meshes and the socket.
for o in list(bpy.data.objects):
    if o is not socket:
        bpy.data.objects.remove(o, do_unlink=True)
root = bpy.data.objects.new("MUSEKU", None)
scene.collection.objects.link(root)
socket.parent = root

def evaluate(sock, ctx):
    """Value of a shader socket for one corner of the mesh: ctx = (object-space position, uv). Handles the few node
    types the cel shaders use to colour a part; noise counts as its middle value."""
    if not sock.is_linked:
        v = getattr(sock, "default_value", 0.0)
        return tuple(v)[:3] if hasattr(v, "__len__") else (float(v),) * 3
    link = sock.links[0]
    n, out = link.from_node, link.from_socket.name
    t = n.bl_idname
    if t == "ShaderNodeTexCoord":
        co, uv = ctx
        return (uv[0], uv[1], 0.0) if out == "UV" else tuple(co)
    if t == "ShaderNodeSeparateXYZ":
        v = evaluate(n.inputs[0], ctx)
        return (v["XYZ".index(out)],) * 3
    if t == "ShaderNodeMapRange":
        x = evaluate(n.inputs["Value"], ctx)[0]
        a, b, c, d = (n.inputs[k].default_value for k in ("From Min", "From Max", "To Min", "To Max"))
        f = (x - a) / (b - a) if b != a else 0.0
        if n.clamp:
            f = min(1.0, max(0.0, f))
        return (c + (d - c) * f,) * 3
    if t == "ShaderNodeValToRGB":
        return tuple(n.color_ramp.evaluate(evaluate(n.inputs[0], ctx)[0])[:3])
    if t == "ShaderNodeVectorMath" and n.operation == "MULTIPLY":
        a, b = evaluate(n.inputs[0], ctx), evaluate(n.inputs[1], ctx)
        return tuple(x * y for x, y in zip(a, b))
    if t == "ShaderNodeTexNoise":
        return (0.5,) * 3
    return (1.0, 1.0, 1.0)

def colour_source(mat):
    """('base' or 'emissive', socket, strength, alpha, image) for one cel or emission material."""
    nodes = mat.node_tree.nodes
    img = next((n.image for n in nodes if n.bl_idname == "ShaderNodeTexImage" and n.image), None)
    alpha = 0.5 if any(n.bl_idname == "ShaderNodeMixShader" for n in nodes) else 1.0
    for n in nodes:
        if n.bl_idname == "ShaderNodeVectorMath" and n.operation == "MULTIPLY" and n.inputs[0].is_linked:
            src = n.inputs[0].links[0].from_node
            if src.bl_idname == "ShaderNodeValToRGB" and src.color_ramp.interpolation == "CONSTANT" and src.inputs[0].is_linked and src.inputs[0].links[0].from_node.bl_idname == "ShaderNodeShaderToRGB":
                return "base", n.inputs[1], 0.0, alpha, img
    em = [n for n in nodes if n.bl_idname == "ShaderNodeEmission"]
    if em:
        e = max(em, key=lambda n: (n.inputs["Color"].is_linked, sum(n.inputs["Color"].default_value[:3])))
        return "emissive", e.inputs["Color"], min(4.0, e.inputs["Strength"].default_value), alpha, img
    return "base", None, 0.0, alpha, img

def corner_colours(mesh, mats):
    """Per material slot: one colour if it is flat, else a list per loop (baked to vertex colours)."""
    uv = mesh.uv_layers.active.data if mesh.uv_layers else None
    out = {}
    for slot, mat in enumerate(mats):
        if mat is None or mat.name in HIDDEN:
            continue
        kind, sock, *_ = colour_source(mat)
        if sock is None:
            out[slot] = (0.8, 0.8, 0.8); continue
        seen = {}
        for poly in mesh.polygons:
            if poly.material_index != slot:
                continue
            for li in poly.loop_indices:
                co = mesh.vertices[mesh.loops[li].vertex_index].co
                seen[li] = evaluate(sock, (co, uv[li].uv if uv else (0.0, 0.0)))
        values = list(seen.values())
        flat = not values or all(max(abs(a - b) for a, b in zip(v, values[0])) < 0.02 for v in values)
        out[slot] = (values[0] if values else evaluate(sock, ((0, 0, 0), (0, 0)))) if flat else seen
    return out

converted = {}
def game_material(mat, colour, painted):
    key = (mat.name, painted)
    if key in converted:
        return converted[key]
    kind, _, strength, alpha, img = colour_source(mat)
    g = bpy.data.materials.new(mat.name)
    nt = g.node_tree
    p = next(n for n in nt.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled")
    p.inputs["Roughness"].default_value = 0.8
    p.inputs["Alpha"].default_value = alpha
    col = (1.0, 1.0, 1.0) if painted else tuple(min(1.0, c) for c in colour)
    # glTF only multiplies vertex colours into the base colour, so a painted glow is stored as a base colour and the
    # game draws it unlit (extras "unlit").
    if kind == "base" or painted:
        p.inputs["Base Color"].default_value = (*col, 1)
        p.inputs["Emission Strength"].default_value = 0.0
    else:
        p.inputs["Base Color"].default_value = (0, 0, 0, 1)
        p.inputs["Emission Color"].default_value = (*col, 1)
        p.inputs["Emission Strength"].default_value = max(1.0, strength)
    if painted:
        vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = "Paint"
        nt.links.new(vc.outputs["Color"], p.inputs["Base Color"])
    if img is not None:
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = img
        nt.links.new(t.outputs["Color"], p.inputs["Emission Color"])
        p.inputs["Emission Strength"].default_value = max(strength, 1.0)
    g["toon"] = 1 if kind == "base" else 0
    g["unlit"] = 1 if kind != "base" else 0
    if alpha < 1:
        g.surface_render_method = "BLENDED"
    converted[key] = g
    return g

tris = 0
for name, mesh, mw, mats in baked:
    hidden = {i for i, m in enumerate(mats) if m is None or m.name in HIDDEN}
    bm = bmesh.new(); bm.from_mesh(mesh)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in hidden], context="FACES")
    bm.to_mesh(mesh); bm.free()
    colours = corner_colours(mesh, mats)
    painted = {slot for slot, c in colours.items() if isinstance(c, dict)}
    if painted:
        layer = mesh.color_attributes.new("Paint", "BYTE_COLOR", "CORNER")
        for li in range(len(mesh.loops)):
            layer.data[li].color = (1, 1, 1, 1)
        for slot in painted:
            for li, c in colours[slot].items():
                layer.data[li].color = (*(min(1.0, x) for x in c), 1)
    slots = [p.material_index for p in mesh.polygons]  # clearing the slots also clears these
    mesh.materials.clear()
    for slot, m in enumerate(mats):
        mesh.materials.append(game_material(m, colours.get(slot, (1, 1, 1)), slot in painted) if slot in colours else None)
    mesh.polygons.foreach_set("material_index", slots)
    o = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(o)
    o.parent = root
    o.matrix_world = mw
    tris += sum(len(p.vertices) - 2 for p in mesh.polygons)

for m in list(bpy.data.materials):
    if m.users == 0:
        bpy.data.materials.remove(m)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_extras=True, export_apply=True, export_yup=True,
                          export_animations=False, export_skins=False, export_lights=False, export_cameras=False,
                          export_vertex_color="ACTIVE")
print(f"MUSEKU exported: {len(baked)} meshes, {tris} triangles, socket width {socket['bodyWidth']:.4f}, to {OUT}")
