"""Build a grid-snapped Korean UI font from the installed Noto Sans CJK."""
from pathlib import Path
from string import printable
from PIL import Image, ImageDraw, ImageFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

root = Path(__file__).resolve().parents[1]
source = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
font = ImageFont.truetype(source, 16, index=1)
chars = set(printable[:95])
for path in (root / 'src').rglob('*'):
    if path.suffix in ('.ts', '.tsx'):
        chars.update(char for char in path.read_text() if ord(char) >= 0x2000 and char.isprintable())
fb = FontBuilder(1024, isTTF=True)
names = {ord(char): 'uni%04X' % ord(char) for char in sorted(chars)}
fb.setupGlyphOrder(['.notdef', *names.values()])
fb.setupCharacterMap(names)
shapes = {'.notdef': TTGlyphPen(None).glyph()}
metrics = {'.notdef': (1024, 0)}
for code, name in names.items():
    char = chr(code)
    grid = Image.new('1', (22,22))
    ImageDraw.Draw(grid).text((1,16), char, font=font, fill=1, anchor='ls')
    pen = TTGlyphPen(None)
    for y in range(22):
        start = None
        for x in range(23):
            ink = x < 22 and grid.getpixel((x,y))
            if ink and start is None:
                start = x
            elif not ink and start is not None:
                left, right = (start-1)*64, (x-1)*64
                bottom, top = (15-y)*64, (16-y)*64
                pen.moveTo((left,bottom))
                pen.lineTo((left,top))
                pen.lineTo((right,top))
                pen.lineTo((right,bottom))
                pen.closePath()
                start = None
    shapes[name] = pen.glyph()
    bounds = grid.getbbox()
    metrics[name] = (round(font.getlength(char))*64, (bounds[0]-1)*64 if bounds else 0)
fb.setupGlyf(shapes)
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=896, descent=-192)
fb.setupNameTable({'familyName':'Bonggu Grid','styleName':'Regular','uniqueFontIdentifier':'BongguGrid-Regular-v1','fullName':'Bonggu Grid','psName':'BongguGrid-Regular',
 'copyright':'Derived from Noto Sans CJK, copyright Adobe and Google. Licensed under the SIL Open Font License, Version 1.1.'})
fb.setupOS2(sTypoAscender=896,sTypoDescender=-192,usWinAscent=960,usWinDescent=192)
fb.setupPost()
fb.font.flavor = 'woff'
fb.save(root/'public/assets/fonts/bonggu-grid.woff')
