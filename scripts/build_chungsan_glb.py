"""Build a small, mobile-friendly GLB prototype of the Chungsan station exterior."""
import bpy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/3d/ep01/chungsan-station.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, roughness=0.82, metallic=0.0):
    m = bpy.data.materials.new(name); m.diffuse_color = (*color, 1); m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness; bsdf.inputs['Metallic'].default_value = metallic
    return m

CLAY = mat('clay_plaster', (.46, .31, .24)); ROOF = mat('clay_tile', (.11, .10, .12))
WOOD = mat('warm_wood', (.28, .15, .09)); WINDOW = mat('warm_window', (.95, .58, .22), .62)
STONE = mat('platform_stone', (.22, .22, .22)); IRON = mat('rail_iron', (.10, .11, .12), .36, .5)
PAPER = mat('ticket_paper', (.92, .70, .38))

def cube(name, loc, scale, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.selected_objects[-1]; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(material)
    if bevel:
        mod = o.modifiers.new('hand_formed_edges', 'BEVEL'); mod.width = bevel; mod.segments = 2
    return o

def cylinder(name, loc, radius, depth, material, vertices=12):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    o = bpy.context.selected_objects[-1]; o.name = name; o.data.materials.append(material); return o

# X is across the platform, Y points toward the station, Z is vertical.
cube('WalkableGround', (0, 0, -.12), (7.4, 4.0, .12), STONE, .06)
cube('PlatformEdge', (0, -3.45, .12), (7.4, .12, .24), STONE, .04)
cube('StationBuilding', (0, 2.25, 1.65), (4.7, 1.45, 1.65), CLAY, .12)
cube('StationRoof', (0, 2.25, 3.42), (5.15, 1.75, .18), ROOF, .08)
cube('StationRoofCap', (0, 2.25, 3.72), (4.65, 1.52, .12), ROOF, .05)
for x in (-3.25, 3.25):
    cube('Window', (x, .76, 1.85), (.72, .05, .72), WINDOW, .04)
    cube('WindowFrameV', (x, .69, 1.85), (.06, .08, .76), WOOD, .02)
    cube('WindowFrameH', (x, .69, 1.85), (.76, .08, .06), WOOD, .02)
cube('Door', (0, .72, 1.3), (1.0, .07, 1.3), WOOD, .05)
cube('DoorLight', (0, .62, 2.2), (.72, .05, .36), WINDOW, .03)
cube('Timetable', (5.15, .35, 1.55), (.72, .10, 1.0), WOOD, .04)
cube('TimetablePaper', (5.15, .20, 1.58), (.58, .04, .78), PAPER, .02)

cube('BenchSeat', (-2.0, -.25, .74), (1.3, .36, .12), WOOD, .08)
cube('BenchBack', (-2.0, .10, 1.15), (1.3, .10, .38), WOOD, .06)
for x in (-2.9, -1.1): cube('BenchLeg', (x, -.25, .38), (.10, .10, .38), WOOD, .03)
cylinder('LampPost', (2.35, .65, 2.25), .08, 4.5, IRON)
cylinder('LampGlow', (2.35, .65, 4.58), .30, .18, WINDOW, 16)
for x in (-2.8, -1.85): cube('Rail', (x, -3.8, -.03), (.055, 4.0, .055), IRON, .02)
for y in (-6.7, -5.8, -4.9, -4.0, -3.1, -2.2, -1.3, -.4): cube('Sleeper', (-2.3, y, -.12), (1.35, .08, .08), WOOD, .02)

def marker(name, loc):
    o = cube(name, loc, (.18, .18, .18), PAPER); o.hide_render = True; o.hide_viewport = True; return o
marker('ticketGround', (-.65, -2.25, .24)); marker('timetable', (5.15, .35, .24))
marker('master', (2.9, .25, .24)); marker('door', (0, .4, .24)); marker('bench', (-2.0, -.25, .24))
collision = cube('CollisionWalkable', (0, 0, -.28), (7.1, 3.7, .08), STONE)
collision.hide_render = True; collision.hide_viewport = True

if not bpy.context.scene.world:
    bpy.context.scene.world = bpy.data.worlds.new('ChungsanNight')
bpy.context.scene.world.color = (.015, .025, .04)
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT.with_suffix('.blend')))
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_apply=True, export_materials='EXPORT', export_cameras=False, export_lights=False)
print(f'Wrote {OUT}')
