# 작업 인계 · 2026-12-04

## 현재 상태

- 기존 `bonggu/` 소스를 기반으로 9편 연작(EP.01~09)을 구현·유지했다. 원래 파일을 지우거나 새 프로젝트를 만들지 않았다.
- **테스트 및 빌드 통과**: `npm test`(엔진 회귀 테스트 6개 통과 + `scripts/validate_episodes.mjs` 9개 편·19개 장면·참조 에셋 전체 검증 통과) 및 `npm run build`(`tsc --noEmit` + Vite 프로덕션 빌드) 성공.
- **EP.01**: 청산역 기존 데이터·점수(100점)·완료 화면을 보존하고, 삼천상회·화물 승강장 두 장소와 두 번째 100점 챕터를 추가했다.
- **EP.02~09**: 공통 데이터 빌더(`src/episodes/series.ts`)로 각 2개 장소, 연결된 단서/아이템 퍼즐, 100점 엔딩과 오답 반응을 등록했다. EP.02 사진 조각 조합, EP.06 TV 신호 선택 미니게임을 포함하며, 한국어 조사(`으로/로`, `을/를`, `과/와`) 자동 처리(`josa` 헬퍼)로 대사·힌트 문장 오타를 교정했다.
- **편별 저장 v2**: 기존 `bonggu77.progress.v1`은 유효할 때 `v2`로 마이그레이션하고 청산역 완료 점수를 보존한다. 손상된 `v2`는 덮어쓰지 않는다.
- **음성 에셋 검증 완료**: `scripts/voice_manifest.json`의 **161개 대사·챕터·엔딩 클립**이 `public/assets/voices/ep01~ep09/`에 모두 생성되어 있으며(`OggS` 헤더 및 크기 >= 1KB, 총 7,129.4 KB) 정상 확인했다. `josa` 교정으로 대사 문구가 일부 수정된 `scripts/voice_manifest.json`은 갱신 완료했다(기존 OGG 파일은 그대로 재생 가능).
- **문서 및 검증 스크립트 마무리**:
  - `scripts/validate_episodes.mjs`에 `public/assets/` 실파일 존재/비어있음 검사, `walkArea` 경계 검사, 대사 공백 검사, `hints` 플래그·대상 유효성 검사를 추가했다.
  - `docs/ASSETS.md`에 전체 254개 에셋(배경 19, 캐릭터 29, 아이템 13, 음악 10, 효과음 4, 음성 161, 폰트 2, 대체용 `fallback` 16)의 경로·규격·제작 방식·임시 여부를 정리했다.
  - `README.md`를 9편 연작, 실행·테스트, Vercel 배포, 조작·이어하기, `docs/ASSETS.md` 연동, EP.10+ 추가 코드 예시까지 포함해 한국어로 마무리했다.

## 남은 작업 및 환경 제약

1. **브라우저 실제 플레이 QA**: 현재 실행 환경에서 `browseros-neo` MCP가 기동되지 않았고, 샌드박스 경계(`/Users/mywellplus_release/Desktop/night_series` 외부의 Chrome 및 `golden-line-master/node_modules/playwright-core`) 접근이 제한되어 `scripts/browser_playthrough.mjs`를 직접 실행하지 못했다. 로컬 터미널에서 아래 명령으로 타이틀·EP.01~09·모바일 화면·저장을 최종 확인한다.
2. **수정된 조사 문장 음성 선택 재생성**: `.venvs/qwen3-tts`가 연결 폴더 외부에 있어 재실행하지 못했다. 교정된 조사(`쪽지와`, `가게로` 등) 발음까지 일치시키려면 로컬 터미널에서 `generate_voice.py`를 재실행한다(캐시 변경분만 재생성됨).
3. **임시 미술 보강 (선택)**: EP.01 `shop.png`/`platform.png`와 EP.02~09 배경·연령별 봉구·아이템 그림은 로컬 Pillow VGA 임시 그림이므로, 필요 시 `docs/ASSETS.md` 경로에 맞춰 교체한다.

## 주요 명령

```sh
npm ci
npm test
npm run build
# 브라우저 QA (로컬 터미널에서 Vite 실행 후 별도 실행)
npm run dev
node scripts/browser_playthrough.mjs
# 변경된 조사 대사 음성만 재생성 및 검증
/Users/mywellplus_release/.venvs/qwen3-tts/bin/python scripts/generate_voice.py --manifest scripts/voice_manifest.json
/Users/mywellplus_release/.venvs/qwen3-tts/bin/python scripts/generate_voice.py --manifest scripts/voice_manifest.json --verify
```

## 주의

- `scripts/vendor/`에는 로컬 Pillow 설치가 있다. 생성 도구용이고 일반 빌드에는 필요하지 않다.
- `tools/yue_out/`은 실패한 YuE 원본 작업 디렉터리다. 게임은 `public/assets/music/`의 실제 OGG를 사용한다.
- 실제 배포, DNS 변경, 커밋·푸시는 사용자가 별도 지시하지 않았다.
