"""Dependency-free, multi-material GLB builder for the Chungsan blockout."""
import json, struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/3d/ep01/chungsan-station.glb'
materials = [('clay_plaster',(.46,.31,.24,1)),('clay_tile',(.09,.08,.10,1)),('warm_wood',(.28,.15,.09,1)),('warm_window',(.95,.58,.22,1)),('platform_stone',(.22,.22,.22,1)),('rail_iron',(.10,.11,.12,1)),('ticket_paper',(.92,.70,.38,1)),('grass',(.10,.17,.11,1))]
primitives=[]; nodes=[]
faces=((0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,4,5),(0,5,1),(1,5,6),(1,6,2),(2,6,7),(2,7,3),(4,0,3),(4,3,7))

def box(name, loc, half, material, hidden=False):
    if hidden:
        nodes.append({'name':name,'extras':{'interactionMarker':True}}); return
    x,y,z=loc; a,b,c=half
    # glTF is Y-up; the blockout authoring coordinates use Z-up.
    p=[x-a,z-c,y-b,x+a,z-c,y-b,x+a,z-c,y+b,x-a,z-c,y+b,x-a,z+c,y-b,x+a,z+c,y-b,x+a,z+c,y+b,x-a,z+c,y+b]
    primitives.append((p,[v for f in faces for v in f],material)); nodes.append({'name':name})

box('WalkableGround',(0,0,-.12),(7.4,4,.12),4); box('PlatformEdge',(0,-3.45,.12),(7.4,.12,.24),4)
box('GrassBank',(-5.8,1.8,.05),(1.3,2,.08),7); box('GrassBank',(5.9,1.8,.05),(1.1,2,.08),7)
box('StationBuilding',(0,2.25,1.65),(4.7,1.45,1.65),0); box('StationRoof',(0,2.25,3.42),(5.15,1.75,.18),1); box('StationRoofCap',(0,2.25,3.72),(4.65,1.52,.12),1)
box('StationSign',(0,.62,2.85),(1.45,.08,.22),2); box('StationSignGlow',(0,.50,2.85),(1.18,.03,.12),6)
for x in (-4.35,4.35): box('FacadePillar',(x,.70,1.65),(.12,.12,1.65),2)
for x in (-3.25,3.25):
    box('Window',(x,.76,1.85),(.72,.05,.72),3); box('WindowFrameV',(x,.69,1.85),(.06,.08,.76),2); box('WindowFrameH',(x,.69,1.85),(.76,.08,.06),2)
box('Door',(0,.72,1.3),(1,.07,1.3),2); box('DoorLight',(0,.62,2.2),(.72,.05,.36),3)
box('Timetable',(5.15,.35,1.55),(.72,.1,1),2); box('TimetablePaper',(5.15,.2,1.58),(.58,.04,.78),6)
box('BenchSeat',(-2,-.25,.74),(1.3,.36,.12),2); box('BenchBack',(-2,.1,1.15),(1.3,.1,.38),2)
for x in (-2.9,-1.1): box('BenchLeg',(x,-.25,.38),(.1,.1,.38),2)
box('LampPost',(2.35,.65,2.25),(.08,.08,2.25),5); box('LampGlow',(2.35,.65,4.58),(.3,.3,.09),3)
for x in (-2.8,-1.85): box('Rail',(x,-3.8,-.03),(.055,4,.055),5)
for y in (-6.7,-5.8,-4.9,-4,-3.1,-2.2,-1.3,-.4): box('Sleeper',(-2.3,y,-.12),(1.35,.08,.08),2)
for name,loc in [('ticketGround',(-.65,-2.25,.24)),('timetable',(5.15,.35,.24)),('master',(2.9,.25,.24)),('door',(0,.4,.24)),('bench',(-2,-.25,.24))]: box(name,loc,(.18,.18,.18),6,True)
box('CollisionWalkable',(0,0,-.28),(7.1,3.7,.08),4,True)

def pad(data): return data + b'\0' * ((4-len(data)%4)%4)
binary=bytearray(); views=[]; accessors=[]; gltf_primitives=[]
for p,idx,material in primitives:
    pb=struct.pack('<%sf'%len(p),*p); po=len(binary); binary.extend(pad(pb)); pv=len(views); views.append({'buffer':0,'byteOffset':po,'byteLength':len(pb),'target':34962})
    pa=len(accessors); accessors.append({'bufferView':pv,'componentType':5126,'count':len(p)//3,'type':'VEC3','min':[-8,-8,-1],'max':[8,8,6]})
    ib=struct.pack('<%sI'%len(idx),*idx); io=len(binary); binary.extend(pad(ib)); iv=len(views); views.append({'buffer':0,'byteOffset':io,'byteLength':len(ib),'target':34963})
    ia=len(accessors); accessors.append({'bufferView':iv,'componentType':5125,'count':len(idx),'type':'SCALAR'}); gltf_primitives.append({'attributes':{'POSITION':pa},'indices':ia,'material':material})
nodes=[{'name':'StationVisual','mesh':0}]+[node for node in nodes if 'extras' in node]
doc={'asset':{'version':'2.0','generator':'Bonggu GLB multi-material builder'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':[{'primitives':gltf_primitives}],'materials':[{'name':n,'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':c,'roughnessFactor':.84}} for n,c in materials],'buffers':[{'byteLength':len(binary)}],'bufferViews':views,'accessors':accessors}
json_bytes=json.dumps(doc,separators=(',',':')).encode()
j=json_bytes + b' ' * ((4-len(json_bytes)%4)%4)
total=12+8+len(j)+8+len(binary); glb=struct.pack('<4sII',b'glTF',2,total)+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binary),b'BIN\0')+binary
OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_bytes(glb); print(f'Wrote {OUT} ({len(glb)/1024:.1f} KB, {len(primitives)} primitives)')
