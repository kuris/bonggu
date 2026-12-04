#!/usr/bin/env python3
"""Distinct 1990s DOS VGA pixel-art backgrounds, age variants, and items for EP.01~09."""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets'
font = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc', 11)
small = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc', 9)
rng = Random(7719)

BAYER4 = (
    (0, 8, 2, 10),
    (12, 4, 14, 6),
    (3, 11, 1, 9),
    (15, 7, 13, 5),
)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def blend(a, b, f):
    return tuple(max(0, min(255, round(a[i] * (1 - f) + b[i] * f))) for i in range(3))


def dither_grad(im, x0, y0, x1, y1, top_c, bot_c):
    c1, c2 = rgb(top_c), rgb(bot_c)
    px = im.load()
    span = max(1, y1 - y0)
    for y in range(max(0, y0), min(im.height, y1 + 1)):
        t = (y - y0) / span
        for x in range(max(0, x0), min(im.width, x1 + 1)):
            b = (BAYER4[y & 3][x & 3] + 0.5) / 16.0
            f = min(1.0, max(0.0, t * 1.1 - 0.05))
            px[x, y] = c2 if f > b else c1 if f < b - 0.25 else blend(c1, c2, 0.5)


def vgrad(d, x0, y0, x1, y1, top_c, bot_c):
    c1, c2 = rgb(top_c), rgb(bot_c)
    span = max(1, y1 - y0)
    for y in range(y0, y1 + 1):
        d.line((x0, y, x1, y), fill=blend(c1, c2, (y - y0) / span))


def wood_floor(im, d, y0, base_c, dark_c, plank_h=8):
    vgrad(d, 0, y0, 319, 159, base_c, dark_c)
    bc, dc = rgb(base_c), rgb(dark_c)
    for y in range(y0, 160, plank_h):
        d.line((0, y, 319, y), fill=blend(bc, dc, 0.55))
        step = 36 + ((y // plank_h) % 2) * 18
        for x in range((y * 3) % step, 320, step):
            d.line((x, y, x - 6, min(159, y + plank_h)), fill=blend(bc, dc, 0.45))


def tile_floor(d, y0, c1, c2, line_c, size=12):
    vgrad(d, 0, y0, 319, 159, c1, c2)
    for y in range(y0, 160, size):
        d.line((0, y, 319, y), fill=line_c)
    for x in range(-20, 340, size + 6):
        d.line((x, y0, x - 24, 159), fill=line_c)


def dirt_floor(d, y0, c1, c2, specks):
    vgrad(d, 0, y0, 319, 159, c1, c2)
    for _ in range(950):
        d.point((rng.randrange(320), rng.randrange(y0, 160)), fill=rng.choice(specks))


def hanging_lamp(d, cx, y0, y1, shade_c, glow_c):
    d.line((cx, y0, cx, y1), fill='#25202e', width=1)
    d.polygon([(cx - 8, y1 + 4), (cx + 8, y1 + 4), (cx + 4, y1), (cx - 4, y1)], fill=shade_c, outline='#1e1a26')
    d.ellipse((cx - 3, y1 + 3, cx + 3, y1 + 7), fill=glow_c)


def sign_board(d, x0, y0, x1, y1, bg, border, txt_c, text):
    d.rectangle((x0, y0, x1, y1), fill=bg, outline=border, width=1)
    d.text(((x0 + x1) // 2, (y0 + y1) // 2), text, font=font, anchor='mm', fill=txt_c)


def door_right(d, frame_c, panel_c, handle_c, label, glass=False, shutter=False):
    d.rectangle((264, 72, 312, 122), fill=frame_c, outline='#1d1926', width=2)
    if shutter:
        d.rectangle((268, 76, 308, 118), fill='#2c2436')
        for y in range(77, 100, 3):
            d.line((268, y, 308, y), fill='#7b7788')
            d.line((268, y + 1, 308, y + 1), fill='#4a4859')
        d.rectangle((268, 101, 308, 118), fill='#3c2f42')
        d.line((268, 101, 308, 101), fill='#c4a87d')
    else:
        d.rectangle((268, 76, 308, 118), fill=panel_c, outline='#262030')
        if glass:
            d.rectangle((273, 81, 303, 99), fill='#3a4f6e', outline='#232838')
            d.line((276, 94, 286, 84), fill='#6b89ad')
        d.rectangle((273, 102 if glass else 82, 303, 114), fill=blend(rgb(panel_c), (20, 18, 28), 0.2))
        d.rectangle((298, 99, 303, 103), fill=handle_c)
    d.text((288, 65), label, font=small, anchor='mm', fill='#f4d49c')


def make_scene(ep, key):
    im = Image.new('RGB', (320, 160), '#1f1c2a')
    d = ImageDraw.Draw(im)

    if (ep, key) == ('ep01', 'shop'):
        # 1988 삼천상회: 따뜻한 백열등, 반쯤 내린 셔터, 진열대, 계산대 & 장부
        vgrad(d, 0, 0, 319, 107, '#543c3e', '#8c624d')
        d.rectangle((0, 0, 319, 20), fill='#342630')
        wood_floor(im, d, 108, '#b5845c', '#7c533c')
        # 진열대 (좌측)
        d.rectangle((12, 34, 92, 108), fill='#4c342e', outline='#261b1c')
        for sy in (52, 70, 88):
            d.line((14, sy, 90, sy), fill='#2c1d1c', width=2)
            for bx in range(18, 86, 12):
                d.rectangle((bx, sy - 12, bx + 8, sy - 2), fill=rng.choice(['#d97854', '#e3bd72', '#648d73', '#b35c5c']), outline='#2a1f24')
        # 백열등
        hanging_lamp(d, 130, 0, 22, '#4a3c42', '#ffe099')
        hanging_lamp(d, 230, 0, 22, '#4a3c42', '#ffe099')
        sign_board(d, 108, 26, 224, 42, '#2d2534', '#d7a974', '#f6dcb0', '삼천상회')
        # 가게 계산대 (shopCounter: x=96..139, y=77..113)
        d.rectangle((96, 78, 139, 112), fill='#6b4736', outline='#261b1f', width=2)
        d.rectangle((94, 75, 141, 81), fill='#b8825b', outline='#332220')
        d.rectangle((102, 65, 118, 75), fill='#3b434f', outline='#1f222a')
        d.rectangle((104, 67, 116, 71), fill='#9dc29d')
        # 삼천상회 장부 (shopLedger: x=145..185, y=71..104)
        d.rectangle((145, 72, 186, 107), fill='#5a3c30', outline='#261b1f', width=2)
        d.polygon([(149, 76), (182, 74), (184, 95), (151, 97)], fill='#edd8aa', outline='#574138')
        d.line((166, 75, 167, 96), fill='#9b7e66')
        for ly in (80, 85, 90):
            d.line((154, ly, 163, ly), fill='#6b524a')
            d.line((170, ly - 1, 180, ly - 1), fill='#6b524a')
        # 우유 상자
        d.rectangle((202, 86, 246, 110), fill='#3f6282', outline='#202c3c')
        d.line((204, 96, 244, 96), fill='#28425c')
        door_right(d, '#4a4354', '#5c4b56', '#e6c37d', '승강장 →', shutter=True)

    elif (ep, key) == ('ep01', 'platform'):
        # 1988 옛 화물 승강장: 야외 보랏빛 황혼 하늘, 먼 산, 전신주, 철길, 화물 상자
        dither_grad(im, 0, 0, 319, 86, '#2a2444', '#a85f6e')
        d.polygon([(0, 86), (48, 62), (105, 82), (175, 56), (242, 78), (319, 58), (319, 92), (0, 92)], fill='#3d3454')
        # 철길 & 침목
        d.rectangle((0, 92, 319, 108), fill='#554b5e')
        for sx in range(0, 320, 12):
            d.line((sx, 95, sx - 6, 106), fill='#352b38', width=2)
        d.line((0, 97, 319, 97), fill='#8e8896')
        d.line((0, 103, 319, 103), fill='#767080')
        # 전신주 & 신호등
        d.line((55, 10, 55, 108), fill='#322634', width=3)
        d.line((38, 22, 72, 22), fill='#322634', width=2)
        d.line((0, 22, 319, 16), fill='#433648')
        d.line((282, 34, 282, 106), fill='#2d2638', width=3)
        d.ellipse((277, 26, 287, 36), fill='#221d2a', outline='#5e586a')
        d.ellipse((279, 28, 285, 34), fill='#f2b65a')
        dirt_floor(d, 108, '#967c72', '#6b5758', ['#554448', '#ae9084', '#7e6664'])
        d.line((0, 108, 319, 108), fill='#c4ad98', width=2)
        # 화물 인계 기록판 (cargoLog: x=122..166, y=76..108)
        d.rectangle((124, 76, 164, 108), fill='#4c3a44', outline='#231b26', width=2)
        d.rectangle((128, 80, 160, 103), fill='#ead3a5', outline='#8a675a')
        for ly in (85, 90, 95, 99):
            d.line((132, ly, 155, ly), fill='#6b514a')
        # 낡은 화물 상자 (cargoBox: x=172..216, y=88..121)
        d.rectangle((172, 90, 214, 118), fill='#8a6345', outline='#33231d', width=2)
        d.line((173, 91, 213, 117), fill='#5c3f2b', width=2)
        d.line((213, 91, 173, 117), fill='#5c3f2b', width=2)
        d.rectangle((184, 78, 208, 90), fill='#a67a56', outline='#33231d')

    elif (ep, key) == ('ep02', 'first'):
        # 1992 동네 오락실: 어두운 네온 실내, 오락기 2대, 네온 간판, 순위표
        vgrad(d, 0, 0, 319, 108, '#1e1938', '#382a5e')
        tile_floor(d, 108, '#4f3a66', '#332548', '#251a36', 14)
        sign_board(d, 95, 16, 225, 34, '#18142b', '#e85a9c', '#7ef2ff', 'ARCADE · 오락실')
        # 순위 사진 게시판 (clue: x=39..93, y=78..111)
        d.rectangle((40, 78, 92, 110), fill='#2c2345', outline='#6de0f6', width=1)
        d.rectangle((45, 83, 87, 104), fill='#f0d6a8')
        for ly in (88, 93, 98):
            d.line((49, ly, 82, ly), fill='#534068')
        # 사진 조각 테이블 (item: x=111..141, y=92..113)
        d.rectangle((108, 104, 142, 113), fill='#4e3a5c', outline='#211a2e')
        d.polygon([(117, 94), (132, 93), (134, 103), (118, 104)], fill='#f2d7a4', outline='#3c2c46')
        # 오락기 2대 (use: x=159..212, y=75..114)
        for cx, scr, marq in [(160, '#36b5ff', '#f26b8a'), (188, '#6ef29c', '#f5c25b')]:
            d.polygon([(cx, 75), (cx + 22, 75), (cx + 24, 114), (cx - 2, 114)], fill='#292646', outline='#151326')
            d.rectangle((cx + 2, 77, cx + 20, 82), fill=marq)
            d.rectangle((cx + 3, 84, cx + 19, 97), fill='#13233d', outline=scr)
            d.line((cx + 5, 92, cx + 11, 87), fill=scr)
            d.line((cx + 11, 87, cx + 17, 93), fill='#ff7eb6')
            d.rectangle((cx, 99, cx + 22, 103), fill='#49466e')
            d.point((cx + 5, 98), fill='#ff4d6d')
        # 나머지 사진 조각 스툴 (fragment: x=220..250)
        d.rectangle((222, 104, 248, 113), fill='#4e3a5c', outline='#211a2e')
        door_right(d, '#322b4d', '#543c6b', '#f2c977', '수리점 →', glass=True)

    elif (ep, key) == ('ep02', 'second'):
        # 1992 수리 가게: 공구 걸이, 녹색 오실로스코프, 수리대
        vgrad(d, 0, 0, 319, 108, '#2d3742', '#4c626b')
        tile_floor(d, 108, '#7a7568', '#524e45', '#3c3832', 16)
        sign_board(d, 96, 16, 224, 34, '#242d36', '#8eb8b0', '#f0dcb0', '전자 수리 가게')
        # 공구 페그보드
        d.rectangle((140, 42, 250, 78), fill='#5e4b3c', outline='#2e241f')
        for tx in range(148, 244, 14):
            d.line((tx, 48, tx, 68), fill='#a6b2bd', width=2)
            d.rectangle((tx - 2, 46, tx + 2, 52), fill='#d96846')
        # 수리표 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 78, 100, 112), fill='#3c4852', outline='#d4b178', width=2)
        d.rectangle((53, 83, 95, 106), fill='#f2e2ba')
        for ly in (88, 94, 100):
            d.line((58, ly, 90, ly), fill='#4d5d6b')
        # 작업대 & 테스트 모니터
        d.rectangle((112, 88, 186, 114), fill='#6b4d3b', outline='#2c1f1a', width=2)
        d.rectangle((122, 66, 152, 88), fill='#3a424d', outline='#1c2026')
        d.rectangle((126, 70, 148, 84), fill='#1c3b2c', outline='#67e08e')
        d.line((128, 77, 134, 73, 140, 81, 146, 76), fill='#7efca4')

    elif (ep, key) == ('ep03', 'first'):
        # 1995 교실: 큰 녹색 칠판, 창문 밖 가을 나무, 나무 책상들, 미닫이 교실문
        vgrad(d, 0, 0, 319, 108, '#d4b88c', '#b08f6a')
        d.rectangle((0, 74, 319, 108), fill='#8a6345')
        wood_floor(im, d, 108, '#c79663', '#8c613b')
        # 창문 (좌상단)
        d.rectangle((12, 22, 82, 72), fill='#84b6d4', outline='#5c3d2e', width=2)
        d.ellipse((24, 40, 52, 68), fill='#c97442')
        d.line((47, 22, 47, 72), fill='#5c3d2e', width=2)
        # 녹색 칠판 (중앙 상단)
        d.rectangle((98, 22, 242, 70), fill='#264a38', outline='#6b452d', width=3)
        d.text((170, 38), '교 실 · D-9', font=font, anchor='mm', fill='#eef2dc')
        d.line((120, 54, 210, 54), fill='#9ec4ad')
        # 쪽지 게시판 (clue: x=39..93, y=78..111)
        d.rectangle((42, 78, 90, 109), fill='#8c6244', outline='#38251a')
        d.rectangle((48, 83, 70, 101), fill='#f7e49e', outline='#6b5538')
        d.rectangle((72, 85, 86, 103), fill='#a9d4e8', outline='#476273')
        # 책상과 필통 (item: x=111..141)
        d.rectangle((108, 96, 144, 113), fill='#a67247', outline='#3d271a')
        d.rectangle((116, 91, 134, 96), fill='#4a78a8', outline='#22374f')
        # 교탁 & 자리표 (use: x=159..212, y=75..114)
        d.rectangle((162, 78, 208, 113), fill='#8c5c38', outline='#382315', width=2)
        d.rectangle((170, 82, 200, 100), fill='#f2e6c9', outline='#614c3b')
        for gy in (86, 91, 96):
            d.line((173, gy, 197, gy), fill='#857263')
        door_right(d, '#6b4933', '#966b4c', '#e6c57a', '문방구 →', glass=True)

    elif (ep, key) == ('ep03', 'second'):
        # 1995 문방구: 알록달록 문구 진열대, 별 스티커, 유리 진열장
        vgrad(d, 0, 0, 319, 108, '#9e686c', '#c78c76')
        tile_floor(d, 108, '#e3be8d', '#b88f5e', '#8c6943', 14)
        sign_board(d, 86, 16, 234, 34, '#472a36', '#f2c172', '#fff0c4', '청산 문방구')
        # 진열장
        for sx in range(118, 250, 26):
            d.rectangle((sx, 44, sx + 22, 86), fill='#5c3d46', outline='#2e1d24')
            for sy in (52, 64, 76):
                d.rectangle((sx + 3, sy, sx + 19, sy + 7), fill=rng.choice(['#f0b35d', '#67b3d9', '#e36d7c', '#7bc47f']))
        # 영수증 핀 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#4a343b', outline='#e0b479', width=2)
        d.rectangle((56, 83, 88, 107), fill='#f7edd2')
        for ly in (88, 93, 98, 102):
            d.line((60, ly, 84, ly), fill='#6b5954')
        # 카운터
        d.rectangle((114, 92, 186, 114), fill='#784d49', outline='#301f22', width=2)
        d.rectangle((120, 96, 178, 106), fill='#a6d0db', outline='#395661')

    elif (ep, key) == ('ep04', 'first'):
        # 1997 봉구의 집: 따뜻한 안방, 달력(12월), 자개장, 교자상, 미닫이문
        vgrad(d, 0, 0, 319, 108, '#8c695a', '#614642')
        wood_floor(im, d, 108, '#d49d6a', '#966642', 10)
        # 벽 달력
        d.rectangle((22, 32, 62, 68), fill='#f2e7cc', outline='#4f3834')
        d.rectangle((22, 32, 62, 42), fill='#b84a48')
        d.text((42, 37), '12월', font=small, anchor='mm', fill='#ffffff')
        # 자개장 (배경 중앙)
        d.rectangle((110, 32, 224, 106), fill='#3b2422', outline='#1c1112', width=2)
        for dx in (114, 152, 190):
            d.rectangle((dx, 36, dx + 32, 98), fill='#4d302c', outline='#c9a36b')
        # 통장 기록 테이블 (clue: x=39..93, y=78..111)
        d.rectangle((42, 82, 90, 110), fill='#6e4736', outline='#2b1a16', width=2)
        d.rectangle((48, 86, 84, 102), fill='#4c76a3', outline='#253b54')
        # 영수증 소반 (item: x=111..141)
        d.rectangle((110, 103, 142, 112), fill='#75422d', outline='#2e1912')
        d.rectangle((118, 94, 134, 103), fill='#f0dfb4', outline='#614f3d')
        # 가계부 책상 (use: x=159..212, y=75..114)
        d.rectangle((160, 82, 210, 113), fill='#7d4d37', outline='#2e1b16', width=2)
        d.rectangle((168, 86, 202, 102), fill='#f2e2bc', outline='#6b5542')
        door_right(d, '#5e3f32', '#c9b38f', '#4a3228', '시장 →')

    elif (ep, key) == ('ep04', 'second'):
        # 1997 청산 시장: 야외 저녁 천막, 줄전구, 공책/학용품 좌판
        dither_grad(im, 0, 0, 319, 88, '#2c2544', '#854e5d')
        dirt_floor(d, 108, '#9e7f6b', '#695148', ['#523c37', '#b5947d', '#7a6056'])
        # 줄무늬 시장 천막
        for sx in range(0, 320, 20):
            d.polygon([(sx, 12), (sx + 20, 12), (sx + 16, 42), (sx - 4, 42)],
                      fill='#c9594b' if (sx // 20) % 2 == 0 else '#edd6a4', outline='#402526')
        for lx in range(30, 300, 60):
            d.line((lx, 42, lx, 52), fill='#2c242c')
            d.ellipse((lx - 4, 52, lx + 4, 60), fill='#ffd97d')
        sign_board(d, 96, 18, 224, 34, '#362328', '#f0c070', '#fff0c2', '청산 시장')
        # 시장 메모판 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#5c4034', outline='#e0b479', width=2)
        d.rectangle((53, 84, 93, 105), fill='#f2dfb4')
        # 학용품 상자
        d.rectangle((112, 92, 178, 116), fill='#8f6142', outline='#382419', width=2)
        for nx in range(118, 170, 12):
            d.rectangle((nx, 84, nx + 9, 94), fill=rng.choice(['#5882a6', '#d46a5b', '#75a66e']), outline='#2a2126')

    elif (ep, key) == ('ep05', 'first'):
        # 2001 야간 근무실: 푸른 형광등, 밤 창문, 철제 캐비닛, 교대 일지
        vgrad(d, 0, 0, 319, 108, '#28364f', '#425673')
        tile_floor(d, 108, '#77828f', '#4b5563', '#363f4d', 16)
        # 형광등
        d.rectangle((60, 10, 130, 16), fill='#d9f7ff', outline='#3a536b')
        d.rectangle((190, 10, 260, 16), fill='#d9f7ff', outline='#3a536b')
        # 야경 창문
        d.rectangle((14, 24, 92, 72), fill='#172238', outline='#617794', width=2)
        for wx, wy in [(26, 48), (38, 42), (56, 54), (72, 46)]:
            d.rectangle((wx, wy, wx + 4, wy + 5), fill='#f2d072')
        # 캐비닛
        d.rectangle((220, 38, 254, 108), fill='#5a6778', outline='#262d38')
        for cy in (44, 64, 84):
            d.rectangle((224, cy, 250, cy + 16), fill='#6b798c', outline='#353f4d')
        # 교대 일지 (clue: x=39..93, y=78..111)
        d.rectangle((42, 82, 92, 110), fill='#475466', outline='#1e2633', width=2)
        d.rectangle((48, 86, 86, 103), fill='#e8edf2', outline='#5e6e82')
        # 열쇠 서랍 (item: x=111..141)
        d.rectangle((110, 98, 142, 112), fill='#536275', outline='#222b38')
        # 교대표 (use: x=159..212, y=75..114)
        d.rectangle((160, 76, 210, 112), fill='#3c4b5e', outline='#1e2733', width=2)
        d.rectangle((165, 80, 205, 106), fill='#dce7f2', outline='#627891')
        door_right(d, '#3e4c5e', '#58687a', '#d9c589', '창고 →')

    elif (ep, key) == ('ep05', 'second'):
        # 2001 창고: 철제 랙, 골판지 박스, 노란 구루마, 철망 전등
        vgrad(d, 0, 0, 319, 108, '#232833', '#424954')
        tile_floor(d, 108, '#66635b', '#403e39', '#2b2a26', 18)
        hanging_lamp(d, 160, 0, 26, '#48525e', '#ffe49e')
        # 철제 선반
        for rx in (110, 180, 250):
            d.line((rx, 24, rx, 108), fill='#586370', width=2)
        for ry in (42, 68, 92):
            d.line((110, ry, 250, ry), fill='#586370', width=2)
        for bx, by in [(116, 48), (144, 46), (186, 48), (118, 72), (188, 74)]:
            d.rectangle((bx, by, bx + 24, by + 19), fill='#a67c53', outline='#402e20')
        # 물품 위치표 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#39424f', outline='#d4b178', width=2)
        d.rectangle((53, 84, 93, 105), fill='#e8dec3')
        # 구루마
        d.line((150, 84, 150, 112), fill='#d9a73b', width=2)
        d.line((150, 112, 178, 112), fill='#d9a73b', width=3)
        d.ellipse((146, 111, 154, 119), fill='#262830')

    elif (ep, key) == ('ep06', 'first'):
        # 2002 동네 호프집: 월드컵 붉은 배너, 벽돌벽, 태극기 가랜드, 브라운관 TV
        vgrad(d, 0, 0, 319, 108, '#3c2530', '#5e373c')
        for by in range(20, 108, 8):
            d.line((0, by, 319, by), fill='#4a2b32')
        wood_floor(im, d, 108, '#966346', '#613c2b')
        # 붉은 응원 배너
        d.rectangle((86, 16, 234, 34), fill='#b82c36', outline='#f2d06b')
        d.text((160, 25), '2002 대한민국!', font=font, anchor='mm', fill='#ffffff')
        # TV 모델표 (clue: x=39..93, y=78..111)
        d.rectangle((42, 79, 90, 109), fill='#473138', outline='#f2c56b', width=2)
        d.rectangle((47, 84, 85, 103), fill='#f2e2bd')
        # 건전지 테이블 (item: x=111..141)
        d.rectangle((110, 102, 142, 113), fill='#6b4232', outline='#2b1914')
        d.rectangle((118, 95, 134, 102), fill='#d9763b', outline='#2b1914')
        # 한빛 88 브라운관 TV (use: x=159..212, y=75..114)
        d.rectangle((160, 76, 210, 110), fill='#302c3b', outline='#181521', width=2)
        d.rectangle((165, 81, 200, 104), fill='#28593c', outline='#788294')
        d.line((170, 92, 195, 92), fill='#a2e3b0')
        d.ellipse((180, 88, 186, 96), outline='#e8fff0')
        door_right(d, '#4a3136', '#784846', '#f2c76b', '전파사 →', glass=True)

    elif (ep, key) == ('ep06', 'second'):
        # 2002 전파사: 쌓인 브라운관 TV, 리모컨 진열대, 리모컨 목록
        vgrad(d, 0, 0, 319, 108, '#3b3c54', '#5c5973')
        tile_floor(d, 108, '#9c9282', '#6e6559', '#4d463e', 16)
        sign_board(d, 96, 16, 224, 34, '#272a3d', '#e6b865', '#fff2c4', '청산 전파사')
        for tx in (122, 156, 190):
            d.rectangle((tx, 46, tx + 28, 70), fill='#323645', outline='#1b1d26')
            d.rectangle((tx + 3, 50, tx + 25, 65), fill='#2d455e')
        # 리모컨 목록 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#3c3b52', outline='#e6b865', width=2)
        d.rectangle((53, 84, 93, 105), fill='#f2e6c2')
        # 노란/빨간/파란 테이프 리모컨 진열
        d.rectangle((112, 90, 186, 114), fill='#6b5848', outline='#2c231e', width=2)
        for rx, tape in [(122, '#e04f4f'), (142, '#f0d448'), (162, '#4a8cd4')]:
            d.rectangle((rx, 94, rx + 10, 108), fill='#2b2d36', outline='#14151a')
            d.rectangle((rx, 103, rx + 10, 106), fill=tape)

    elif (ep, key) == ('ep07', 'first'):
        # 2005 사무실: 파티션 큐비클, 모니터, 베이지색 레이저 프린터
        vgrad(d, 0, 0, 319, 108, '#4f5d70', '#6e7e91')
        tile_floor(d, 108, '#8d96a1', '#606873', '#434a54', 18)
        d.rectangle((70, 10, 150, 15), fill='#e0f6ff')
        d.rectangle((180, 10, 260, 15), fill='#e0f6ff')
        # 파티션 & 모니터
        d.rectangle((106, 52, 248, 86), fill='#5d6e82', outline='#343f4d')
        d.rectangle((120, 34, 150, 56), fill='#2c3340', outline='#1a1e26')
        d.rectangle((123, 37, 147, 52), fill='#68a8d4')
        # 출력 대기표 (clue: x=39..93, y=78..111)
        d.rectangle((42, 79, 90, 109), fill='#445061', outline='#1f2630', width=2)
        d.rectangle((47, 84, 85, 103), fill='#eef2f7')
        # 바뀐 문서철 (item: x=111..141)
        d.rectangle((110, 100, 142, 113), fill='#78685a', outline='#302924')
        d.rectangle((116, 93, 136, 100), fill='#d99f48', outline='#47351e')
        # 프린터 (use: x=159..212, y=75..114)
        d.rectangle((162, 82, 208, 112), fill='#cfc9ba', outline='#4a4740', width=2)
        d.rectangle((168, 76, 202, 83), fill='#f2efe6', outline='#7a766c')
        d.rectangle((172, 92, 198, 102), fill='#52565e')
        door_right(d, '#485566', '#67788c', '#d6dde6', '당직실 →', glass=True)

    elif (ep, key) == ('ep07', 'second'):
        # 2005 당직실: 간이 침대, 녹색 스탠드, 열쇠함, 당직 기록
        vgrad(d, 0, 0, 319, 108, '#283247', '#44536b')
        wood_floor(im, d, 108, '#8c725a', '#594738', 10)
        # 간이 침대
        d.rectangle((174, 86, 250, 112), fill='#4a586b', outline='#212833', width=2)
        d.rectangle((178, 80, 196, 88), fill='#d6dde6')
        # 당직 기록 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#3b4759', outline='#d4b178', width=2)
        d.rectangle((53, 84, 93, 105), fill='#f0e5c7')
        # 책상 & 녹색 스탠드
        d.rectangle((112, 88, 166, 114), fill='#6b4d3b', outline='#291d16', width=2)
        d.line((138, 72, 138, 88), fill='#c4a25a', width=2)
        d.polygon([(128, 72), (148, 72), (144, 64), (132, 64)], fill='#2d734a', outline='#173b26')

    elif (ep, key) == ('ep08', 'first'):
        # 2009 예식장 대기실: 파스텔 크림/로즈 벽, 아치형 거울, 꽃장식, 양문
        vgrad(d, 0, 0, 319, 108, '#9e838c', '#cfb6b4')
        tile_floor(d, 108, '#e8cfa9', '#ba9f7b', '#967c5c', 16)
        # 아치형 거울 & 꽃
        d.ellipse((128, 22, 192, 66), fill='#b8d6e0', outline='#d4af68', width=3)
        d.rectangle((128, 44, 192, 92), fill='#b8d6e0', outline='#d4af68', width=3)
        d.ellipse((220, 56, 248, 82), fill='#f2a7b8', outline='#6b8c58')
        # 리본 사진 (clue: x=39..93, y=78..111)
        d.rectangle((42, 79, 90, 109), fill='#634a54', outline='#d4af68', width=2)
        d.rectangle((48, 84, 84, 103), fill='#f7ede2')
        d.rectangle((62, 86, 70, 101), fill='#4a88c7')
        # 접수표 (item: x=111..141)
        d.rectangle((110, 100, 142, 113), fill='#785560', outline='#36242a')
        d.rectangle((118, 92, 134, 100), fill='#fff5e6', outline='#4a88c7')
        # 빈 상자 (use: x=159..212, y=75..114)
        d.rectangle((164, 84, 206, 112), fill='#855a64', outline='#362228', width=2)
        d.rectangle((176, 78, 194, 88), fill='#e8d5c8', outline='#b8566a')
        door_right(d, '#d4af68', '#efe3d5', '#c49645', '사진관 →')

    elif (ep, key) == ('ep08', 'second'):
        # 2009 사진관: 배경 스크린, 조명 우산 삼각대, 사진 원본
        vgrad(d, 0, 0, 319, 108, '#4a435c', '#7a6c85')
        wood_floor(im, d, 108, '#bf987c', '#826350', 10)
        # 롤 스크린
        d.rectangle((124, 18, 224, 96), fill='#d9d4e0', outline='#423a4d', width=2)
        # 조명 삼각대
        d.line((236, 48, 226, 110), fill='#2c2b36', width=2)
        d.line((236, 48, 246, 110), fill='#2c2b36', width=2)
        d.polygon([(220, 42), (242, 32), (244, 54)], fill='#f2f2f7', outline='#5e5c6b')
        # 사진 원본 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#40384f', outline='#e0b479', width=2)
        d.rectangle((53, 84, 93, 105), fill='#f2e8d8')

    elif (ep, key) == ('ep09', 'first'):
        # 2026 봉구의 집: 따뜻한 서재, 책장, 플로어 램프, 옛 열차 액자
        vgrad(d, 0, 0, 319, 108, '#4e586e', '#7c8899')
        wood_floor(im, d, 108, '#c7a483', '#8c6e54', 10)
        # 책장
        d.rectangle((112, 24, 212, 86), fill='#5c4234', outline='#2e201a', width=2)
        for by in (42, 62, 82):
            d.line((114, by, 210, by), fill='#3b2920', width=2)
            for bx in range(118, 204, 10):
                d.rectangle((bx, by - 14, bx + 7, by - 2), fill=rng.choice(['#6b8299', '#b86858', '#809c72', '#d4ad63']))
        # 플로어 램프
        d.line((236, 42, 236, 110), fill='#4a3b34', width=2)
        d.polygon([(226, 42), (246, 42), (242, 28), (230, 28)], fill='#f2d699', outline='#6b5538')
        # 낡은 승차권 (clue: x=39..93, y=78..111)
        d.rectangle((42, 80, 90, 109), fill='#54433d', outline='#d4b178', width=2)
        d.rectangle((50, 86, 82, 102), fill='#edd7a8')
        # 옛 약도 (item: x=111..141)
        d.rectangle((110, 100, 142, 113), fill='#6b4d3b', outline='#2e201a')
        d.rectangle((116, 92, 136, 100), fill='#f0dfb4', outline='#7a6048')
        # 현재 지도 (use: x=159..212, y=75..114)
        d.rectangle((160, 80, 210, 112), fill='#6b4d3b', outline='#2e201a', width=2)
        d.rectangle((166, 84, 204, 102), fill='#d9e6d5', outline='#4c6b53')
        door_right(d, '#4f3b32', '#7a5c4c', '#e6c88a', '청산역 →', glass=True)

    elif (ep, key) == ('ep09', 'second'):
        # 2026 옛 청산역 전시실: 보존된 목조 대들보, 유리 전시관, 노을 창밖 철길
        vgrad(d, 0, 0, 319, 108, '#545d75', '#8fa0b0')
        wood_floor(im, d, 108, '#bfa68e', '#85705e', 10)
        # 노을 창밖
        d.rectangle((126, 28, 294, 78), fill='#e08c6e', outline='#4a3936', width=3)
        d.polygon([(126, 78), (170, 54), (225, 68), (294, 48), (294, 78)], fill='#5c506b')
        sign_board(d, 94, 12, 226, 28, '#383042', '#e0b879', '#f7e4b5', '청산역 기억 전시실')
        # 역사 안내판 (clue2: x=47..103, y=78..114)
        d.rectangle((48, 79, 98, 111), fill='#473d4f', outline='#e0b879', width=2)
        d.rectangle((53, 84, 93, 105), fill='#f2e5c4')
        # 유리 전시관
        d.rectangle((118, 80, 178, 114), fill='#6b5444', outline='#2c221d', width=2)
        d.rectangle((122, 66, 174, 82), fill='#b8d6e3', outline='#5c7585')
        d.rectangle((136, 72, 160, 79), fill='#edd5a4')

    # 미세한 도스 디더링 텍스처
    out = im.resize((640, 320), Image.Resampling.NEAREST).quantize(colors=220, method=Image.Quantize.MEDIANCUT).convert('RGB')
    path = OUT / f'backgrounds/{ep}/{key}.png'
    path.parent.mkdir(parents=True, exist_ok=True)
    out.save(path, optimize=True)
    print(path.relative_to(ROOT))


scenes = [
    ('ep01', 'shop'), ('ep01', 'platform'),
    ('ep02', 'first'), ('ep02', 'second'),
    ('ep03', 'first'), ('ep03', 'second'),
    ('ep04', 'first'), ('ep04', 'second'),
    ('ep05', 'first'), ('ep05', 'second'),
    ('ep06', 'first'), ('ep06', 'second'),
    ('ep07', 'first'), ('ep07', 'second'),
    ('ep08', 'first'), ('ep08', 'second'),
    ('ep09', 'first'), ('ep09', 'second'),
]
for ep, key in scenes:
    make_scene(ep, key)

base_dir = OUT / 'characters/bonggu'
palettes = {
    'ep02': ('#75634c', '#9a6948', '#332939'), 'ep03': ('#59687a', '#8b735d', '#332939'),
    'ep04': ('#735c59', '#a68a65', '#332939'), 'ep05': ('#647061', '#909078', '#332939'),
    'ep06': ('#ba6447', '#e3b579', '#332939'), 'ep07': ('#5c677b', '#927765', '#332939'),
    'ep08': ('#574d68', '#b89b87', '#332939'), 'ep09': ('#68727e', '#a89d91', '#77707d'),
}
for ep, (jacket, accent, hair) in palettes.items():
    for mode in ('idle', 'talk', 'walk'):
        im = Image.open(base_dir / f'{mode}.png').convert('RGBA')
        pixels = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = pixels[x, y]
                if not a:
                    continue
                rgb_val = (r, g, b)
                if rgb_val == (117, 99, 76):
                    pixels[x, y] = (*rgb(jacket), a)
                elif rgb_val == (196, 174, 122):
                    pixels[x, y] = (*rgb(accent), a)
                elif rgb_val == (51, 41, 57):
                    pixels[x, y] = (*rgb(hair), a)
        dst = OUT / f'characters/{ep}/bonggu-{mode}.png'
        dst.parent.mkdir(parents=True, exist_ok=True)
        im.save(dst, optimize=True)
