#!/usr/bin/env python3
"""Fit local Draw Things art to 640x320 hotspots and draw original VGA sprites."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets'
SOURCE = ROOT / 'scripts/source_art/station-base.png'
rng = Random(771988)

def save(im, path):
    dst = OUT / path
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, optimize=True)
    print(dst.relative_to(ROOT), im.size)

base = Image.open(SOURCE).convert('RGB').resize((640,320),Image.Resampling.LANCZOS)
sky = Image.new('RGB',(640,320))
sky.paste(base.crop((0,0,640,20)).resize((640,20)),(0,0))
ImageDraw.Draw(sky).rectangle((0,20,639,319),fill='#ad806a')
compressed = base.resize((640,237),Image.Resampling.LANCZOS)
sky.paste(compressed,(0,11))
d = ImageDraw.Draw(sky)
for y in range(248,320):
    shade = int(7*(y-248)/72)
    d.line((0,y,639,y),fill=(173-shade,128-shade,106-shade))
# Mask the old wordless roof area with a station board exactly inside the sign hotspot.
d.rectangle((179,93,330,127),fill='#392f43',outline='#211f30',width=2)
d.rectangle((184,97,326,122),fill='#edd3a4',outline='#9a705b',width=2)
font = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc',22)
d.text((255,108),'청 산 역',font=font,anchor='mm',fill='#342936',stroke_width=0)
# A distinct right-hand village sign stays within the original target rectangle.
d.rectangle((574,190,580,244),fill='#463344')
d.polygon([(537,178),(614,178),(625,191),(614,204),(537,204)],fill='#513b42',outline='#302937')
d.polygon([(542,181),(610,181),(619,191),(610,200),(542,200)],fill='#dfb078',outline='#774e48')
small = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc',16)
d.text((576,190),'마을  →',font=small,anchor='mm',fill='#49313b')
# Small dither in the lower dirt field, with a palette reduction for VGA texture.
for _ in range(1900):
    x,y=rng.randrange(640),rng.randrange(245,320)
    d.point((x,y),fill=rng.choice(['#8b6262','#b98670','#6c5364','#d7a07b']))
station = sky.quantize(colors=240,method=Image.Quantize.MEDIANCUT).convert('RGB')
save(station,'backgrounds/ep01/station.png')

INK='#242332'; HAIR='#332939'; SKIN='#e6a16c'; LIGHT='#f5c38a'
def rect(d,xy,color): d.rectangle(xy,fill=color)
def sprite(person,mode,frame=0):
    im=Image.new('RGBA',(26,38)); d=ImageDraw.Draw(im)
    bob=(0,1,0,1)[frame] if mode=='walk' else 0
    step=(0,2,0,-2)[frame] if mode=='walk' else 0
    # Legs and shoes share one baseline on every frame.
    rect(d,(8-step,27+bob,12-step,34),INK); rect(d,(9-step,28+bob,12-step,33),'#526079' if person=='bonggu' else '#343f58')
    rect(d,(15+step,27+bob,19+step,34),INK); rect(d,(16+step,28+bob,19+step,33),'#596a86' if person=='bonggu' else '#354057')
    rect(d,(7-step,34,13-step,36),INK); rect(d,(14+step,34,21+step,36),INK)
    rect(d,(7-step,34,12-step,35),'#eed5af'); rect(d,(15+step,34,20+step,35),'#eed5af')
    # Jacket or uniform, with the child's cross-body satchel.
    rect(d,(6,17+bob,20,29+bob),INK)
    jacket='#75634c' if person=='bonggu' else '#293c59'
    rect(d,(7,18+bob,19,27+bob),jacket)
    rect(d,(8,18+bob,10,25+bob),'#a7875a' if person=='bonggu' else '#45618a')
    rect(d,(17,19+bob,19,25+bob),'#5b4a3d' if person=='bonggu' else '#405475')
    if person=='bonggu':
        d.line((7,17+bob,17,28+bob),fill='#c4ae7a',width=2)
        rect(d,(16,24+bob,22,30+bob),'#313c42'); rect(d,(17,25+bob,21,29+bob),'#526b64')
    else:
        rect(d,(12,18+bob,13,26+bob),'#e3bb79')
        rect(d,(17,20+bob,18,21+bob),'#d5a756')
    # Arms change subtly during a walk.
    arm=step//2
    rect(d,(5,19+bob+arm,7,27+bob+arm),INK)
    rect(d,(6,23+bob+arm,8,27+bob+arm),SKIN)
    rect(d,(20,20+bob-arm,22,28+bob-arm),INK)
    rect(d,(20,24+bob-arm,22,27+bob-arm),SKIN)
    # Face, nose, eyes and readable mouth pose.
    rect(d,(7,6+bob,20,18+bob),INK)
    rect(d,(9,7+bob,19,16+bob),SKIN)
    rect(d,(16,9+bob,20,14+bob),LIGHT)
    rect(d,(18,13+bob,22,15+bob),SKIN)
    rect(d,(12,10+bob,13,12+bob),INK); rect(d,(17,10+bob,18,12+bob),INK)
    if person=='stationmaster':
        rect(d,(8,4+bob,21,7+bob),'#24374d')
        rect(d,(10,2+bob,19,4+bob),'#405779')
        rect(d,(5,7+bob,22,8+bob),'#2a3244')
        rect(d,(12,14+bob,19,15+bob),'#49343a')
    else:
        rect(d,(7,3+bob,18,7+bob),HAIR)
        rect(d,(6,6+bob,10,10+bob),HAIR)
        rect(d,(16,4+bob,21,8+bob),HAIR)
        rect(d,(10,3+bob,13,4+bob),'#59424a')
    if mode=='talk':
        rect(d,(14,15+bob,17,16+bob),'#793e44')
        d.point((15,15+bob),fill='#f9d4aa')
    else: rect(d,(14,15+bob,17,15+bob),'#7a4a42')
    return im

for person,folder in [('bonggu','bonggu'),('stationmaster','stationmaster')]:
    for mode in ['idle','talk']:
        save(sprite(person,mode),f'characters/{folder}/{mode}.png')
walk=Image.new('RGBA',(104,38))
for i in range(4): walk.alpha_composite(sprite('bonggu','walk',i),(26*i,0))
save(walk,'characters/bonggu/walk.png')

# Inventory art uses the same hand-drawn palette and transparent PNG format.
for item in ['ticket','coin','map']:
    im=Image.new('RGBA',(32,24)); d=ImageDraw.Draw(im)
    if item=='ticket':
        d.polygon([(2,8),(27,4),(30,16),(5,20)],fill='#302837')
        d.polygon([(4,8),(26,5),(28,15),(6,18)],fill='#e6c591')
        d.line((8,10,21,8),fill='#76524a',width=1)
        d.line((9,13,19,11),fill='#76524a',width=1)
        d.line((23,6,25,16),fill='#ab6d5c',width=2)
    elif item=='coin':
        d.ellipse((5,2,27,22),fill='#302c3c')
        d.ellipse((7,3,25,20),fill='#e4ba72',outline='#8c674c',width=2)
        d.ellipse((10,6,22,17),outline='#aa7954')
        d.text((16,12),'100',anchor='mm',fill='#704d48')
    else:
        d.polygon([(3,4),(11,2),(20,5),(29,3),(30,19),(20,21),(11,18),(3,20)],fill='#312c39')
        d.polygon([(5,5),(11,4),(20,7),(27,5),(28,18),(20,19),(11,16),(5,18)],fill='#edcf94')
        d.line((11,4,11,17),fill='#b39068')
        d.line((20,7,20,19),fill='#b39068')
        d.line((7,14,14,10,22,13),fill='#5c6651',width=2)
        d.ellipse((22,10,27,15),outline='#b6564b')
    save(im,f'items/{item}.png')

# Convert any Draw Things generated series backgrounds in scripts/source_art/ to 640x320 VGA PNGs.
for ep, key in [
    ('ep01','shop'),('ep01','platform'),
    ('ep02','first'),('ep02','second'),('ep03','first'),('ep03','second'),
    ('ep04','first'),('ep04','second'),('ep05','first'),('ep05','second'),
    ('ep06','first'),('ep06','second'),('ep07','first'),('ep07','second'),
    ('ep08','first'),('ep08','second'),('ep09','first'),('ep09','second'),
]:
    src = ROOT / f'scripts/source_art/{ep}-{key}.png'
    if src.exists() and src.stat().st_size > 1024:
        art = Image.open(src).convert('RGB').resize((640,320), Image.Resampling.LANCZOS)
        vga = art.quantize(colors=240, method=Image.Quantize.MEDIANCUT).convert('RGB')
        save(vga, f'backgrounds/{ep}/{key}.png')
