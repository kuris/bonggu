"""Draw the original temporary artwork with Pillow. No network resources."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parents[1] / 'public/assets/fallback'
out.mkdir(parents=True, exist_ok=True)
rng = Random(77)
im = Image.new('RGB', (320, 160))
d = ImageDraw.Draw(im)
def box(x,y,w,h,c):
    d.rectangle((x,y,x+w-1,y+h-1), fill=c)
def poly(p,c):
    d.polygon(p, fill=c)
def line(p,c,w=1):
    d.line(p, fill=c, width=w)
def label(x,y,txt,size,fg):
    font = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', size, index=1)
    mask = Image.new('1',(320,160))
    ImageDraw.Draw(mask).text((x,y),txt,font=font,fill=1,anchor='lt',stroke_width=0)
    im.paste(fg,(0,0,320,160),mask)

sky = ['#765274','#915978','#ae657b','#cb747e','#e28985','#eca084','#f6ba8b','#f6cb94']
for i,c in enumerate(sky):
    box(0,i*9,320,9,c)
for i in range(38):
    x=rng.randrange(319); y=rng.randrange(4,59); color=rng.choice(['#ec9c8d','#d58082','#f4b395','#a76a81'])
    box(x,y,rng.randrange(3,23),rng.choice([1,1,2]),color)
for x,y,w in [(0,25,106),(9,26,77),(16,28,56),(223,15,78),(231,16,82),(205,18,52),(229,20,59),(265,36,54),(272,37,37),(198,47,73),(210,49,63),(129,34,49)]:
    box(x,y,w,1,'#efa594' if y<40 else '#ffd0a1')
d.ellipse((240,27,277,64),fill='#ffcf8e')
for y,w in [(48,38),(53,34),(58,30)]:
    box(240+(38-w)//2,y,w,1,'#f0ab83')
poly([(0,67),(17,62),(29,62),(49,56),(64,52),(78,52),(93,56),(108,54),(121,50),(133,51),(153,58),(175,57),(188,51),(204,55),(220,47),(230,47),(244,52),(257,53),(272,59),(287,51),(299,52),(319,58),(319,96),(0,96)],'#996777')
poly([(0,73),(17,68),(30,69),(47,67),(63,66),(78,63),(89,66),(113,60),(123,61),(140,67),(158,68),(175,65),(192,60),(207,61),(222,69),(238,72),(249,64),(263,62),(270,65),(284,55),(292,56),(305,64),(319,62),(319,105),(0,105)],'#715568')
poly([(0,84),(18,74),(33,76),(53,72),(76,77),(92,69),(112,72),(142,77),(166,73),(189,71),(211,78),(232,75),(260,77),(277,69),(290,72),(312,68),(319,67),(319,115),(0,115)],'#514651')
poly([(0,97),(319,89),(319,140),(0,155)],'#69534e')
poly([(0,106),(246,102),(319,100),(319,130),(0,147)],'#89675a')
poly([(19,111),(250,106),(313,104),(294,123),(208,132),(56,141),(0,145)],'#a37b63')
poly([(0,139),(82,133),(153,129),(228,126),(319,121),(319,125),(221,131),(132,138),(0,152)],'#bd8d6b')
poly([(0,146),(319,122),(319,160),(0,160)],'#634f4f')
for i in range(2400):
    x=rng.randrange(320); y=rng.randrange(93,160)
    color=rng.choice(['#806257','#96705d','#a87963','#b38565','#6c5551','#be9073','#765952'])
    box(x,y,rng.randrange(1,4),1,color)
# Tracks and rail ties cross the lower foreground.
for x in range(-32,335,13):
    y=151-int(x*0.066)
    poly([(x,y),(x+8,y),(x+28,y+9),(x+19,y+10)],'#433944')
    line([(x,y),(x+8,y)],'#846258')
for delta in [0,9]:
    line([(0,150+delta),(319,130+delta)],'#302b38',3)
    line([(0,148+delta),(319,128+delta)],'#d39a75')
    line([(0,149+delta),(319,129+delta)],'#a67c6e')
# Trees behind the railway building.
def tree(x,y,s,c):
    box(x-2,y-10,4,29,'#40343d')
    poly([(x-s,y),(x-s,y-7),(x-s+5,y-8),(x-s+5,y-15),(x-7,y-15),(x-7,y-22),(x+4,y-22),(x+4,y-18),(x+11,y-18),(x+11,y-13),(x+s,y-13),(x+s,y-4),(x+s-3,y-4),(x+s-3,y+2)],c)
    for _ in range(37):
        a=x+rng.randint(-s+6,s-6); b=y-rng.randint(2,15)
        box(a,b,rng.randint(1,4),rng.randint(1,2),rng.choice(['#705e57','#62504d','#806b56']))
for args in [(9,83,15,'#55474b'),(227,87,14,'#53494e'),(246,88,16,'#615050'),(308,89,21,'#4e424b'),(317,76,14,'#52454d')]:
    tree(*args)
# Utility poles and wires behind the village road.
for x,y in [(265,53),(293,70)]:
    line([(x,y),(x-1,y+49)],'#4a3a42',2)
    box(x-8,y+4,15,2,'#56424a')
    box(x-6,y+2,2,2,'#d6a185')
    box(x+4,y+2,2,2,'#d6a185')
line([(211,42),(232,49),(259,57),(272,62),(288,74),(318,81)],'#674a57')
# Building foundation, end wall and long cream façade.
poly([(36,108),(193,111),(230,96),(230,101),(201,115),(43,114),(27,111)],'#59474b')
poly([(34,53),(190,51),(190,106),(34,106)],'#a97153')
poly([(39,55),(190,53),(190,103),(39,103)],'#ceaa77')
poly([(190,49),(224,57),(222,96),(190,106)],'#91634e')
poly([(195,55),(221,60),(220,91),(195,100)],'#aa7959')
for y in [66,75,86,100]:
    line([(39,y),(190,y)],'#ae865f')
    line([(191,y),(221,y-5)],'#805a4d')
for i in range(210):
    x=rng.randrange(39,190); y=rng.randrange(57,103)
    box(x,y,rng.choice([1,2,3,4]),1,rng.choice(['#c5a06e','#d8b681','#bc9667']))
box(34,101,157,5,'#76594e')
box(38,104,155,2,'#aa8364')
# Tiled roof and individual shingles.
poly([(22,57),(46,27),(183,25),(197,39),(207,57),(195,61),(30,62)],'#433640')
poly([(27,54),(48,28),(182,26),(200,53),(193,56),(33,58)],'#784638')
poly([(183,27),(216,43),(231,56),(200,57)],'#51363c')
for y,x0,x1 in [(30,46,183),(34,44,186),(39,40,190),(44,36,193),(49,32,197),(53,28,200)]:
    line([(x0,y),(x1,y-2)],'#4f3740',2)
    for x in range(x0+1,x1,7):
        c=rng.choice(['#a3664c','#9a5949','#865044','#ba7854'])
        box(x,y-2-int((x-x0)/(x1-x0)*2),rng.choice([4,5,6]),1,c)
        box(x+1,y-1-int((x-x0)/(x1-x0)*2),1,1,'#663e3e')
line([(25,56),(197,55),(229,54)],'#a17254',2)
line([(30,59),(194,58),(231,56)],'#332b38',2)
# Korean station sign, window, door and timetable.
box(81,45,93,24,'#4b3c40')
box(83,46,88,20,'#e5c183')
box(85,48,84,16,'#f2d49a')
line([(85,64),(168,64)],'#a17b57')
label(100,49,'청 산 역',12,'#533b3a')
for x in [44,79]:
    box(x,67,25,25,'#5b4140')
    box(x+2,69,21,19,'#d88c54')
    box(x+3,70,19,8,'#ffc17b')
    box(x+11,68,2,21,'#774c43')
    box(x+2,78,21,2,'#724740')
    line([(x+4,74),(x+8,70)],'#ffe2a0')
    box(x-1,90,27,2,'#edc58d')
box(111,68,36,39,'#573e3d')
box(114,70,30,33,'#835743')
box(116,71,26,16,'#362f36')
box(118,73,22,11,'#996b55')
line([(119,77),(138,75)],'#c49571')
box(128,72,2,13,'#674b42')
box(116,90,26,10,'#a67556')
box(137,88,3,2,'#e9bc77')
poly([(108,106),(150,106),(156,111),(104,111)],'#c19772')
line([(105,110),(155,110)],'#73574b')
box(158,72,25,30,'#6e4e40')
box(160,73,20,27,'#f1d8a7')
box(162,76,16,3,'#8e5247')
for y in range(82,96,3):
    line([(163,y),(177-rng.randrange(0,4),y)],'#97775c')
box(185,69,3,11,'#624c42')
box(187,73,4,5,'#ffd28a')
# Wooden bench.
for dx in [49,88]:
    box(dx,99,3,14,'#4c393a')
box(45,89,50,4,'#5f3d3d')
box(46,89,47,1,'#b57a56')
box(44,94,51,4,'#6d4640')
box(47,94,46,1,'#b17754')
poly([(46,99),(94,99),(98,103),(42,103)],'#b37b54')
box(42,103,56,2,'#64453f')
# Village sign.
box(280,86,5,36,'#614743')
box(280,90,1,29,'#aa7958')
poly([(267,83),(299,82),(309,89),(299,96),(267,96)],'#5d473f')
poly([(268,83),(298,83),(306,89),(298,94),(268,94)],'#d2a36a')
label(274,84,'마을',9,'#64483e')
for x,y in [(5,115),(11,126),(24,128),(214,101),(229,110),(241,103),(255,111),(274,119),(310,109),(313,121),(304,104),(18,111),(2,129),(218,115),(263,115)]:
    line([(x-2,y-3),(x,y),(x+2,y-6)],'#66594b')
    box(x-2,y,6,1,'#544a46')
    box(x+1,y-2,1,2,'#ab8d60')
im = im.quantize(colors=190).convert('RGB')
im.save(out/'station.png', optimize=True)

def sprite(actor,mode,frames):
    sheet=Image.new('RGBA',(26*frames,38))
    for i in range(frames):
        global im,d
        im=Image.new('RGBA',(26,38)); d=ImageDraw.Draw(im)
        shift=[0,1,0,1][i] if frames>1 else 0
        def p(x,y,w,h,c): box(x,y+shift,w,h,c)
        outline='#2f2b36'; skin='#e4a272'; light='#f6c58b'
        jacket='#bc613c' if actor=='bonggu' else '#283d50'
        trim='#df8751' if actor=='bonggu' else '#4e6b74'
        p(7,5,12,10,outline); p(8,4,10,4,outline)
        p(8,8,13,9,outline); p(10,8,8,9,skin); p(17,10,4,5,light)
        p(13,9,5,2,light); p(11,14,8,3,skin); p(17,14,3 if mode=='talk' else 2,1,'#7e493c')
        p(16,10,1,2,outline)
        if actor=='stationmaster':
            p(6,4,15,4,'#26394a'); p(9,2,11,3,'#486371'); p(7,7,16,2,'#c58b54')
        else:
            p(7,5,10,4,'#41313a'); p(9,4,7,2,'#664342'); p(8,8,3,4,'#48323a'); p(7,12,4,3,skin)
        p(6,17,14,12,outline); p(7,18,12,10,jacket); p(9,18,6,2,trim); p(10,18,3,6,trim)
        p(16,21,4,5,trim); p(17,24,5,3,skin)
        if actor=='bonggu':
            p(6,19,4,8,'#824532'); p(6,24,2,4,'#aa5a3e')
        else:
            p(13,20,2,2,'#ce955d'); p(13,24,1,1,'#ce955d')
        step=[0,2,0,-2][i] if frames>1 else 0
        p(8-step,28,5,6,'#3c4655'); p(14+step,28,5,6,'#36394e')
        p(7-step,33,7,2,outline); p(14+step,33,7,2,outline)
        sheet.alpha_composite(im,(26*i,0))
    base = 'bonggu' if actor=='bonggu' else 'master'
    sheet.save(out/(base+'-'+mode+'.png'))

for mode,n in [('idle',1),('walk',4),('talk',1)]:
    sprite('bonggu',mode,n)
for mode in ['idle','talk']:
    sprite('stationmaster',mode,1)

for name in ['ticket','map','coin']:
    im=Image.new('RGBA',(32,24)); d=ImageDraw.Draw(im)
    if name=='coin':
        d.ellipse((6,3,25,21),fill='#65513d',outline='#27232b')
        d.ellipse((7,3,24,19),fill='#bb915e',outline='#e4bd80')
        d.ellipse((10,6,21,16),outline='#815f47')
        line([(15,7),(15,15),(18,15)],'#e5c688')
    elif name=='ticket':
        poly([(2,8),(28,4),(30,16),(5,20)],'#403440')
        poly([(3,7),(28,3),(29,15),(5,19)],'#e8c68b')
        line([(7,10),(19,8)],'#865b4c')
        line([(8,13),(17,12)],'#865b4c')
        line([(23,6),(25,16)],'#ad8260')
    else:
        poly([(4,5),(11,3),(20,6),(28,4),(30,18),(20,21),(11,18),(4,20)],'#d6af75')
        poly([(11,3),(20,6),(20,21),(11,18)],'#f1d696')
        line([(6,7),(11,12),(19,10),(22,14),(27,11)],'#786d52')
        d.ellipse((22,11,28,17),outline='#a65045')
    im.save(out/(name+'.png'))
