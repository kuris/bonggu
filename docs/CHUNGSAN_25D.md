# EP.01 청산역 외부 · 2.5D 클레이 패스

- 고정 카메라: 640×320 장면 영역, 정면에서 약간 높은 사선. 철길은 좌측 소실점으로, 역무원·시간표·벤치·출입문·승차권이 한 화면에 들어온다.
- 배경: `public/assets/backgrounds/ep01/clay/station-clay.png` (640×320). 작업 폴더의 `Chisel_Build-this-courtyard-in-3D_Flythrough_20261205-051815.mp4` 3초 지점에서 추출한 야간 플랫폼 프레임을 임시 클레이 톤으로 보정했다.
- 전경: `public/assets/backgrounds/ep01/clay/station-foreground.svg` (640×320 투명 레이어). 플랫폼 가장자리와 가로등 번짐만 덮어 캐릭터 발 기준선을 분리한다.
- 캐릭터: 기존 투명 PNG `characters/ep01-modern/bonggu.png`, `bonggu-walk.png`, `stationmaster.png`. 발 기준선은 장면 y=214(원거리)~299(근거리), 원근 배율은 0.82~1.08이다.
- 상호작용 좌표: 장면 데이터의 기존 `sign`, `door`, `timetable`, `bench`, `master`, `ticketGround`, `village` ID를 유지했다. 승차권 영역은 `[228,246,55,38]`로 모바일 탭 여유를 보존했다.
- 음악: 기존 `/assets/music/station.ogg`를 유지한다. 새 이미지·전경·스프라이트는 같은 경로에 교체 파일을 넣으면 코드 수정 없이 반영된다.

현재 배경은 영상에서 분리한 임시 출력물이다. 인물 없는 최종 클레이 세트 출력물이 생기면 같은 `station-clay.png` 경로에 교체한다.
