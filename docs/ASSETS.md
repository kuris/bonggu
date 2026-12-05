# 77년생 김봉구 · BONGGU 77 에셋 목록

`public/assets/` 기준 전체 254개 파일(배경 19, 캐릭터 29, 아이템 13, 배경음 10, 효과음 4, 음성 161, 폰트 2, 대체용 `fallback/` 16)의 규격, 제작 방식, 임시 여부를 정리합니다.

## 공통 오디오 · 폰트 · 대체 리소스

| 구분 | 출력 경로 (`public/assets/`) | 크기 / 용도 | 제작 지시 | 임시 여부 |
| --- | --- | --- | --- | --- |
| 타이틀 음악 | `music/title.ogg` | OGG 루프 · 타이틀 및 엔딩 화면 | `scripts/compose_music.py` 1988년 아케이드풍 FM/8비트 오리지널 패러디 합성 + `ffmpeg` 후처리 | 제작 완료 |
| 효과음 | `sfx/click.ogg`, `footsteps.ogg`, `item_get.ogg`, `train.ogg` | 짧은 OGG · 명령 클릭, 흙 발걸음, 아이템 획득, 먼 기적 | `scripts/generate_sfx.py` 로컬 합성 | 제작 완료 |
| 게임 폰트 | `fonts/bonggu-grid.woff`, `OFL-Noto.txt` | WOFF · 12px/16px 비트맵풍 한글 글꼴 | `scripts/make-font.py` (Noto Sans CJK 기반) | 제작 완료 |
| 대체 에셋 | `fallback/*` (16개) | 로드 실패 시 즉시 폴백용 그림·합성음·스캔라인 | `scripts/draw-fallback.py`, `scripts/make-audio.py` | 폴백 전용 |

## EP.01 · 1988 — 사라진 마지막 열차

| 장면 / 이벤트 | 출력 경로 (`public/assets/`) | 크기 / 용도 | 제작 지시 | 임시 여부 |
| --- | --- | --- | --- | --- |
| 청산역 배경 | `backgrounds/ep01/station.png` | 640×320 PNG · 챕터 1 주 장면 | Draw Things (`Z Image Turbo 1.0`) 생성 후 `scripts/postprocess_images.py`로 간판·문·시간표·벤치·표지판 좌표 정렬 | 제작 완료 |
| 삼천상회 배경 | `backgrounds/ep01/shop.png` | 640×320 PNG · 챕터 2 첫 장면 | `scripts/generate_series_art.py` 로컬 Pillow VGA 스타일 생성 | 임시 그림 |
| 옛 화물 승강장 배경 | `backgrounds/ep01/platform.png` | 640×320 PNG · 챕터 2 마지막 장면 | `scripts/generate_series_art.py` 로컬 Pillow VGA 스타일 생성 | 임시 그림 |
| 11살 봉구 스프라이트 | `characters/bonggu/idle.png`, `talk.png`, `walk.png` | 투명 PNG (walk는 가로 4프레임, 26×38 기준 비율) | `scripts/postprocess_images.py` 처리 | 제작 완료 |
| 역무원 스프라이트 | `characters/stationmaster/idle.png`, `talk.png` | 투명 PNG · 단일 프레임 | `scripts/postprocess_images.py` 처리 (EP.02~09 조연 NPC 공용) | 제작 완료 |
| 소품 아이템 | `items/ticket.png`, `coin.png`, `map.png` | 32×24 투명 PNG · 인벤토리 및 바닥 승차권 | `scripts/postprocess_images.py` 처리 | 제작 완료 |
| 청산역/삼천상회 배경음 | `music/station.ogg` | OGG 루프 · EP.01 전체 장면 | `scripts/compose_music.py` 1988년 철도역 전자피아노·목재 타악 오리지널 패러디 합성 | 제작 완료 |
| 대사·챕터 음성 | `voices/ep01/*.ogg` (48개: 대사 46 + `chapter-0.ogg`, `chapter-1.ogg`) | 24kHz 스테레오 OGG · `narrator`, `bonggu_child`, `stationmaster` | `scripts/build_voice_manifest.mjs` + `scripts/generate_voice.py` (Qwen3-TTS + `ffmpeg` `loudnorm`) | 제작 완료 |

## EP.02 ~ EP.09 편별 에셋

EP.02~09는 각 편마다 2개 장면(`first`, `second`), 연령별 봉구 스프라이트 3종(`idle`, `talk`, `walk`), 편별 핵심 소품 아이템, 전용 배경음, 전체 대사·엔딩 음성 클립을 가집니다. 조연 NPC 스프라이트는 현재 `characters/stationmaster/idle.png`, `talk.png`를 공용 참조합니다.

| 편 | 배경 (`backgrounds/epXX/first.png`, `second.png` · 640×320) | 캐릭터 (`characters/epXX/bonggu-{idle,talk,walk}.png`) | 아이템 (`items/epXX/*.png` · 32×24) | 음악 (`music/epXX.ogg`) | 음성 (`voices/epXX/*.ogg`) | 임시 여부 |
| --- | --- | --- | --- | --- | --- | --- |
| EP.02 · 1992 오락실의 제왕 | 동네 오락실(`first.png`), 수리 가게(`second.png`) | 15세 봉구 (`52×66`, walk 4프레임) | `item.png`(사진 조각), `fragment.png`(나머지 조각), `combined.png`(완성 사진) | `ep02.ogg` · 1990년대 아케이드 FM/8비트 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.03 · 1995 첫사랑과 수능 | 교실(`first.png`), 문방구(`second.png`) | 18세 봉구 (`52×66`, walk 4프레임) | `item.png`(바뀐 필통) | `ep03.ogg` · 청춘 발라드/학교 종소리풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.04 · 1997 아버지의 비밀 통장 | 봉구의 집(`first.png`), 청산 시장(`second.png`) | 20세 봉구 (`52×66`, walk 4프레임) | `item.png`(낡은 영수증) | `ep04.ogg` · 늦은 90년대 시티팝풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.05 · 2001 수상한 야간근무 | 야간 근무실(`first.png`), 창고(`second.png`) | 24세 봉구 (`52×66`, walk 4프레임) | `item.png`(창고 열쇠) | `ep05.ogg` · Y2K 야간 앰비언트풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.06 · 2002 월드컵 대소동 | 동네 호프집(`first.png`), 전파사(`second.png`) | 25세 봉구 (`52×66`, walk 4프레임) | `item.png`(건전지) | `ep06.ogg` · 2002년 경기장 응원 전자음풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.07 · 2005 퇴근의 비밀 | 사무실(`first.png`), 당직실(`second.png`) | 28세 봉구 (`52×66`, walk 4프레임) | `item.png`(바뀐 문서철) | `ep07.ogg` · 2000년대 오피스 전자음풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.08 · 2009 사라진 결혼반지 | 예식장 대기실(`first.png`), 사진관(`second.png`) | 32세 봉구 (`52×66`, walk 4프레임) | `item.png`(접수표) | `ep08.ogg` · 웨딩홀 팝/벨 신스풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |
| EP.09 · 2026 인생은 아직 진행 중 | 봉구의 집(`first.png`), 옛 청산역(`second.png`) | 49세 봉구 (`52×66`, walk 4프레임) | `item.png`(옛 약도) | `ep09.ogg` · 회고적 로파이/철도 메모리풍 | 14개 (대사 13 + `ending.ogg`) | 배경·캐릭터·아이템 임시 / 음원·음성 완료 |

## 후속 미술·음성 보강 안내

- **배경·스프라이트 교체**: `public/assets/backgrounds/`, `characters/`, `items/`의 동일 경로에 최종 픽셀 아트 PNG를 덮어쓰면 코드 수정 없이 즉시 반영됩니다. EP.02~09 조연 NPC 외형을 편별로 분리하려면 `src/episodes/series.ts`의 `actors.helper` 경로만 편 ID별로 분기하면 됩니다.
- **음성 재검증 및 부분 재생성**: `src/episodes/series.ts`의 한국어 조사 교정(`josa`)으로 대사 원문이 일부 수정된 항목은 `scripts/voice_manifest.json`에 반영되어 있으며, 기존 OGG 파일은 모두 정상 재생됩니다. 수정된 문장 음성을 다시 생성하려면 아래 명령을 실행합니다.

```sh
/Users/mywellplus_release/.venvs/qwen3-tts/bin/python scripts/generate_voice.py --manifest scripts/voice_manifest.json
/Users/mywellplus_release/.venvs/qwen3-tts/bin/python scripts/generate_voice.py --manifest scripts/voice_manifest.json --verify
```
