#!/usr/bin/env python3
"""Repair illegible generated text in scene art without changing scene composition."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/backgrounds'

FONT_PATHS = [
    '/System/Library/Fonts/AppleSDGothicNeo.ttc',
    '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',
]
font_path = next(path for path in FONT_PATHS if Path(path).exists())


def font(size: int):
    return ImageFont.truetype(font_path, size)


def patch(ep: str, ops):
    path = OUT / ep
    im = Image.open(path).convert('RGB')
    d = ImageDraw.Draw(im)
    for box, fill, text, size, text_fill in ops:
        d.rectangle(box, fill=fill)
        if text:
            x0, y0, x1, y1 = box
            d.text(((x0 + x1) // 2, (y0 + y1) // 2), text,
                   font=font(size), anchor='mm', fill=text_fill)
    im.save(path, optimize=True)
    print(path.relative_to(ROOT), 'fixed')


# EP.01: generated shop sign contained a meaningless Korean-like string.
patch('ep01/shop.png', [
    ((10, 0, 478, 116), '#9c554e', '삼천상회', 42, '#211b2b'),
])

# EP.03: classroom notice and stationery-shop sign/receipt were unreadable.
patch('ep03/first.png', [
    ((42, 42, 202, 214), '#f7f3e7', '1. 김봉구\n2. 자리표\n3. 수능\n4. 친구\n5. 약속', 18, '#25283a'),
])
patch('ep03/second.png', [
    ((438, 0, 608, 83), '#d8b0a7', '청산 문방구', 24, '#4b2027'),
    ((8, 18, 104, 250), '#f6f0dc', '문방구 영수증\n\n연필      500\n노트     1,200\n별 스티커  300', 13, '#30303b'),
])

# EP.06: the chalkboard was rendered as broken glyphs.
patch('ep06/first.png', [
    ((274, 62, 584, 232), '#2e674b', '2002 대한민국!\n월드컵 대소동', 25, '#f1f6dc'),
])

# EP.07: replace the generated pseudo-text on the duty log with readable Korean.
patch('ep07/second.png', [
    ((31, 56, 250, 254), '#fbfaf2', '당직 기록\n\n□ 22:00 인수인계\n□ 23:30 순찰 완료\n□ 01:00 이상 없음\n□ 02:30 기록 확인', 18, '#252534'),
])

# EP.05/06: replace pseudo-debug labels on the warehouse and radio-shop boards.
patch('ep05/second.png', [
    ((0, 76, 144, 238), '#fbfaf2', '물품 위치표\n\n□ A-1 박스\n□ A-2 박스\n□ B-1 카트\n□ 출입 기록\n\nEXIT', 14, '#252534'),
])
patch('ep06/second.png', [
    ((0, 72, 175, 222), '#fbfaf2', '리모컨 목록\n\n1. 빨강\n2. 노랑\n3. 파랑\n4. 전원\n5. 채널\n6. 음량', 14, '#252534'),
])

# EP.09: clarify the small museum sign that was filled with random digits.
patch('ep09/second.png', [
    ((36, 132, 153, 228), '#e3c38e', '0312\n자정 열차\n기록 보관', 12, '#463238'),
])
