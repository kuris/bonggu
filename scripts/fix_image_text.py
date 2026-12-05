#!/usr/bin/env python3
"""Repair generated sign text while preserving the original pixel-art surfaces."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/backgrounds'
FONT_PATHS = [
    '/System/Library/Fonts/AppleSDGothicNeo.ttc',
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
]
FONT_PATH = next(path for path in FONT_PATHS if Path(path).exists())

def fnt(size: int):
    return ImageFont.truetype(FONT_PATH, size)

def pixel_text(im, center, text, size, fill, spacing=2):
    """Draw low-resolution text, then upscale with nearest-neighbour pixels."""
    small = Image.new('RGBA', (im.width // 2, im.height // 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(small)
    d.multiline_text((center[0] // 2, center[1] // 2), text,
                     font=fnt(max(8, size // 2)), anchor='mm', align='center',
                     spacing=max(1, spacing // 2), fill=fill)
    large = small.resize(im.size, Image.Resampling.NEAREST)
    im.paste(large, (0, 0), large)

def texture(d, box, base, accents, seed):
    x0, y0, x1, y1 = box
    d.rectangle(box, fill=base)
    rng = Random(seed)
    for _ in range(max(12, (x1 - x0) * (y1 - y0) // 500)):
        x = rng.randrange(x0 + 2, max(x0 + 3, x1 - 1))
        y = rng.randrange(y0 + 2, max(y0 + 3, y1 - 1))
        d.point((x, y), fill=rng.choice(accents))

def patch(ep, painter):
    path = OUT / ep
    im = Image.open(path).convert('RGB')
    painter(im, ImageDraw.Draw(im))
    im.save(path, optimize=True)
    print(path.relative_to(ROOT), 'fixed')

def shop(im, d):
    texture(d, (20, 3, 463, 94), '#97534d', ['#9e5a50', '#8c4b49', '#a56256'], 101)
    d.line((20, 95, 463, 95), fill='#713e43', width=2)
    pixel_text(im, (241, 57), '삼천상회', 42, '#211d2c')

def classroom(im, d):
    d.polygon([(41, 43), (160, 43), (190, 62), (190, 207), (41, 207)], fill='#f5f0df', outline='#5b5d6a')
    d.polygon([(160, 43), (190, 62), (177, 62), (160, 52)], fill='#e9e3d5')
    d.line((160, 43, 160, 52, 177, 62), fill='#8c8b8b')
    for y in (82, 106, 130, 154, 178):
        d.line((57, y, 174, y), fill='#c6c2b7', width=1)
    pixel_text(im, (121, 117), '1. 봉구의 자리\n2. 자리표\n3. 수능\n4. 친구\n5. 약속', 16, '#26283a', spacing=3)

def stationery(im, d):
    texture(d, (423, 5, 607, 76), '#e2c0b5', ['#d9b2aa', '#e8c9bd'], 105)
    pixel_text(im, (523, 53), '청산 문방구', 24, '#4c252d')
    d.polygon([(10, 25), (83, 25), (96, 38), (96, 244), (10, 244)], fill='#f7f0dc', outline='#5b5360')
    d.line((83, 25, 83, 38, 96, 38), fill='#b4aa9d')
    for y in (74, 98, 122, 146, 170, 194, 218):
        d.line((32, y, 76, y), fill='#b8b2a7', width=1)
    pixel_text(im, (53, 126), '문방구 영수증\n\n연필   500\n노트  1,200\n별 스티커 300', 11, '#30303b', spacing=2)

def warehouse(im, d):
    texture(d, (0, 22, 121, 242), '#252533', ['#2c2b3b', '#1e1f2c', '#343342'], 109)
    pixel_text(im, (56, 145), '물품 위치표\n\n□ A-1 박스\n□ A-2 박스\n□ B-1 카트\n□ 출입 기록\n\nEXIT', 12, '#eee8d3', spacing=1)

def tavern(im, d):
    texture(d, (273, 58, 434, 150), '#2e674b', ['#326d4f', '#2a6046', '#397454'], 111)
    pixel_text(im, (354, 103), '2002 대한민국!\n월드컵 대소동', 19, '#eef4db', spacing=3)

def radio_shop(im, d):
    texture(d, (0, 42, 119, 242), '#faf8ec', ['#f0eddf', '#fffdf3'], 113)
    for y in (111, 133, 155, 177, 199, 221):
        d.line((22, y, 96, y), fill='#c5c4ba', width=1)
    pixel_text(im, (58, 147), '리모컨 목록\n\n1. 빨강\n2. 노랑\n3. 파랑\n4. 전원\n5. 채널\n6. 음량', 11, '#2c2c38', spacing=1)

def duty(im, d):
    texture(d, (32, 54, 233, 243), '#fbfaf2', ['#f4f2e7', '#fffdf6'], 115)
    for y in (124, 151, 178, 205, 232):
        d.line((60, y, 214, y), fill='#c8c5b9', width=1)
    pixel_text(im, (136, 151), '당직 기록\n\n□ 22:00 인수인계\n□ 23:30 순찰 완료\n□ 01:00 이상 없음\n□ 02:30 기록 확인', 13, '#282735', spacing=1)

def museum(im, d):
    texture(d, (42, 139, 148, 204), '#d5a96f', ['#d0a26a', '#e0b87a', '#c99a65'], 117)
    pixel_text(im, (94, 175), '0312\n자정 열차\n기록 보관', 11, '#49343b', spacing=1)

patch('ep01/shop.png', shop)
patch('ep03/first.png', classroom)
patch('ep03/second.png', stationery)
patch('ep06/first.png', tavern)
patch('ep07/second.png', duty)
patch('ep09/second.png', museum)
