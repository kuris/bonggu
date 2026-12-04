#!/usr/bin/env python3
"""Original scene, character and prop cues for the local Draw Things pipeline."""
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
STYLE=('Original hand-painted 1990s Korean DOS VGA adventure game pixel art, 256-color dither, '
       'clean readable silhouettes, imaginative comic mystery, beautiful backgrounds, '
       'late afternoon or warm indoor practical light, no UI, no cursor, no watermark, '
       'no borrowed game characters, no logos, no legible writing.')
SCENES=[
('ep01','shop','1988 rural Korean neighborhood general store Samcheon Sanghoe, half lowered metal shutter, warm amber interior, ledger on left counter, cash desk at center, old cargo platform path at far right, dusk outside'),
('ep01','platform','1988 abandoned freight railway platform at violet sunset, ledger records on wall left, stacked wooden cargo crates center, railway stationmaster standing area open at right, mysterious distant train lamp'),
('ep02','first','1992 colorful Korean neighborhood video arcade, two distinct upright game cabinets with scratched corners, score photograph displayed on left wall, torn photograph scrap on center table, repair shop exit at far right'),
('ep02','second','1992 small electronics repair shop, numbered score boards and repair tickets pinned on left, workbench with open arcade cabinet center, technician standing area at right'),
('ep03','first','1995 Korean high school classroom before college exams, handwritten note pinned left, pencil case on center desk, seating chart at center right, corridor door at far right'),
('ep03','second','1995 cozy Korean stationery shop, paper receipt left, shelves of pencils and star stickers, school friend standing area at right'),
('ep04','first','1997 modest Korean family home during financial crisis, savings bank passbook on left table, worn market receipt on center table, family ledger at center right, market door far right'),
('ep04','second','1997 small Korean traditional market stall at dusk, vendor memo left, stacked school notebooks, merchant standing area at right, warm and humane mood'),
('ep05','first','2001 overnight work office, shift log on left desk, old warehouse key in center, schedule board center right, warehouse door far right, fluorescent lights'),
('ep05','second','2001 dim warehouse, item location list left, orderly boxes and handcart, coworker standing area at right, blue night light and warm desk lamp'),
('ep06','first','2002 Korean neighborhood pub decorated for football viewing, old CRT television model tag on left, two AA batteries on center table, worn remote control center right, electronics store exit far right'),
('ep06','second','2002 electronics repair shop, remote control compatibility list left, rows of remotes with colored tape, repair shop owner standing area at right, playful anticipation of football match'),
('ep07','first','2005 Korean office at closing time, printer queue sheet left, misplaced document folder on desk center, printer center right, night duty room door far right'),
('ep07','second','2005 quiet night duty room, duty log left, neatly stacked files, helpful coworker standing area at right, warm desk light in dark office'),
('ep08','first','2009 wedding waiting room, ribbon photograph left, reception ticket on table center, empty ring box center right, photography studio exit far right'),
('ep08','second','2009 small wedding photography studio, original film contact sheet left, two differently ribboned ring boxes, photographer standing area at right, warm comic bustle'),
('ep09','first','2026 middle aged Korean man home, old midnight ticket left, faded hand-drawn village map on center table, current map center right, former station path far right, reflective warm light'),
('ep09','second','2026 preserved old Cheongsan rural railway station converted to village memory exhibit, 1988 freight record displayed on left, old sign and train memorabilia, curator standing area at right, hopeful dusk'),
]
CHARACTERS=[
('bonggu-1988','Korean 11-year-old boy in 1988, dark tousled hair, curious face, olive brown jacket, blue trousers, small green shoulder satchel'),
('stationmaster','Korean middle-aged male rural railway stationmaster in 1988, dark navy uniform and cap, reserved expression, small mustache'),
('bonggu-1992','Korean 15-year-old boy in 1992, dark tousled hair, casual arcade jacket, blue trousers, mischievous curious expression'),
('bonggu-1995','Korean 18-year-old high-school boy in 1995, dark hair, loose school jacket, pencil case, awkward sincere expression'),
('bonggu-1997','Korean 20-year-old young man in 1997, casual earth-tone jacket, watchful expression'),
('bonggu-2001','Korean 24-year-old man in 2001, practical work clothes, alert tired eyes'),
('bonggu-2002','Korean 25-year-old man in 2002, red football fan shirt, bright comic expression'),
('bonggu-2005','Korean 28-year-old office worker in 2005, untucked work shirt and slacks, dry amused expression'),
('bonggu-2009','Korean 32-year-old man in 2009, wedding guest suit, earnest slightly frazzled expression'),
('bonggu-2026','Korean 49-year-old man in 2026, a few gray hairs, casual jacket, warm thoughtful expression'),
]
ITEMS=[
('ticket','worn small 1988 Korean rural railway paper ticket with faded midnight stamp, no legible writing'),
('coin','1988 Korean 100 won metal coin, seen from above, no legible writing'),
('map','folded hand drawn 1988 rural village paper map with red circle, no legible writing'),
('ep02-photo','torn half of a 1992 arcade high-score photograph'),
('ep02-fragment','other torn half of a 1992 arcade high-score photograph'),
('ep02-combined','two halves of a 1992 arcade high-score photograph neatly joined'),
('ep03-case','1995 school pencil case with tiny star sticker'),
('ep04-receipt','1997 Korean market paper receipt, faded ink'),
('ep05-key','2001 old brass warehouse key'),
('ep06-battery','two AA batteries from 2002'),
('ep07-folder','2005 worn office document folder'),
('ep08-ticket','2009 wedding photography reception slip with blue ribbon'),
('ep09-map','aged 1988 hand drawn village map rediscovered in 2026'),
]
images=[]
for i,(ep,key,scene) in enumerate(SCENES):
    images.append(dict(id=f'{ep}-{key}',out=f'scripts/source_art/{ep}-{key}.png',
       width=1024,height=512,seed=771900+i,
       prompt=f'Wide straight-on 2:1 point and click background, {scene}. '+STYLE+
       ' Keep foreground walkable at bottom. Distinct interactive clue at x=140 y=185, small loose item at x=250 y=205, puzzle prop at x=365 y=185, exit at x=575 y=195 in 640x320 coordinates. No people.'))
for i,(name,description) in enumerate(CHARACTERS):
    images.append(dict(id=name,out=f'scripts/source_art/{name}.png',
       width=512,height=512,seed=772100+i,
       prompt=f'One full body standing character sprite concept, {description}, centered with generous blank space around entire silhouette on pure white background. '+STYLE+
       ' Side three-quarter view facing right. Single person only, one pose, no scene, no floor, no shadow, no text.'))
for i,(name,description) in enumerate(ITEMS):
    images.append(dict(id=f'item-{name}',out=f'scripts/source_art/item-{name}.png',
       width=384,height=384,seed=772300+i,
       prompt=f'One isolated pixel-art inventory object, {description}, centered on pure white background with ample margin. '+STYLE+
       ' Exactly one object, no hand, no person, no scene, no shadow, no text.'))
manifest=dict(project='bonggu77',model='z_image_turbo_1.0_q8p.ckpt',sampler='UniPC Trailing',
              steps=6,cfg=1.0,images=images)
path=ROOT/'scripts/drawthings_manifest.json'
path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(f'{len(images)} Draw Things cues -> {path}')
