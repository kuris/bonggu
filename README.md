# 77년생 김봉구 · BONGGU 77

1977년생 김봉구의 열한 살(1988)부터 마흔아홉 살(2026)까지를 담은 아홉 편의 한국형 코믹 미스터리 어드벤처입니다. 1990년대 DOS 4:3(640×480) 감성과 9개 명령 팔레트(`이동 / 보기 / 대화 / 줍기 / 사용 / 주기 / 열기 / 닫기 / 밀기`)로 각 편의 사건을 해결합니다.

## 에피소드 구성 (EP.01 ~ EP.09)

타이틀의 **에피소드 선택** 화면에서 모든 편을 독립적으로 시작하거나 이어할 수 있습니다. 각 챕터의 최대 점수는 100점이며, 여러 챕터로 구성된 편은 편 평균을 함께 표시합니다.

| 편 | 연도 | 제목 | 주요 장소 |
| --- | --- | --- | --- |
| EP.01 | 1988 | 사라진 마지막 열차 | 청산역 (챕터 1) → 삼천상회 · 옛 화물 승강장 (챕터 2) |
| EP.02 | 1992 | 오락실의 제왕 | 동네 오락실 · 수리 가게 (사진 조각 조합 퍼즐) |
| EP.03 | 1995 | 첫사랑과 수능 | 교실 · 문방구 |
| EP.04 | 1997 | 아버지의 비밀 통장 | 봉구의 집 · 청산 시장 |
| EP.05 | 2001 | 수상한 야간근무 | 야간 근무실 · 창고 |
| EP.06 | 2002 | 월드컵 대소동 | 동네 호프집 · 전파사 (TV 신호 맞추기 미니게임) |
| EP.07 | 2005 | 퇴근의 비밀 | 사무실 · 당직실 |
| EP.08 | 2009 | 사라진 결혼반지 | 예식장 대기실 · 사진관 |
| EP.09 | 2026 | 인생은 아직 진행 중 | 봉구의 집 · 옛 청산역 |

## 실행 및 검증

Node.js 22.18 이상과 npm이 필요합니다. 프로젝트 루트에서 실행합니다.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

- `npm run dev`: 개발 서버를 실행합니다. 개발 모드에서만 `/?debug=1`로 이동 가능 영역(`walkArea`), 오브젝트 히트 영역, 접근 좌표를 화면에 표시할 수 있습니다(프로덕션 빌드에서는 비활성화).
- `npm test`: 엔진 회귀 테스트(`scripts/game.test.mjs` — 퍼즐 순서, 중복 지급 방지, 9개 편 클리어, 이동 경계, v1→v2 저장 마이그레이션, 편별 저장 격리)와 에피소드 데이터·에셋 무결성 검증(`scripts/validate_episodes.mjs`)을 실행합니다.
- `npm run build`: TypeScript 타입 검사(`tsc --noEmit`) 후 `dist/`에 정적 번들을 생성합니다.

## 조작 방법 및 이어하기

- **길잡이 모드**: 기본으로 켜져 있으며 하단 안내문과 강조 테두리를 따라 진행합니다. **설정**에서 길잡이를 끄면 9개 명령을 직접 선택하는 클래식 방식으로 플레이합니다.
- **키보드 단축키**: 숫자 `1`–`9` 명령 선택, `Enter` 다음 대사, `H` 힌트(2단계), `M` 전체 음소거, `F` 전체 화면, `Esc` 메뉴/창 닫기.
- **모바일·터치**: 별도 호버 없이 대상 탭으로 상호작용하며, 가로·세로 화면 모두 비율을 유지해 플레이할 수 있습니다.
- **저장 및 복구**: 브라우저 `localStorage`에 편별 키(`bonggu77.progress.v2.<episodeId>`)와 최근 플레이 키(`bonggu77.recent.v2`), 설정(`bonggu77.settings.v1`)을 자동 저장합니다. 기존 `bonggu77.progress.v1` 저장본은 첫 로드 시 유효성을 확인해 `v2`로 자동 마이그레이션하며, 손상된 저장본은 덮어쓰지 않고 보존합니다.

## 배포

### Sites

소스와 함께 `.openai/hosting.json`의 `dist` 설정을 사용합니다. `npm run build`로 생성한 정적 출력물을 게시합니다.

### Vercel

Vercel에서 이 소스를 담은 Git 저장소를 새 프로젝트로 가져옵니다. 루트의 `vercel.json`에 Vite preset, `npm run build`, 출력 경로 `dist`가 설정되어 있습니다. 배포가 끝나면 프로젝트 **Domains**에서 `bonggu77.chatgpts.kr`을 추가하고 DNS에 Vercel 레코드를 등록합니다.

- [Vercel 빌드 설정 문서](https://vercel.com/docs/builds/configure-a-build)

## 리소스 교체 및 에셋 목록

편별 전체 에셋 경로, 규격, 제작 스크립트, 임시 에셋 여부는 [docs/ASSETS.md](docs/ASSETS.md)에 정리되어 있습니다. `public/assets/` 아래 해당 경로의 파일을 교체하고 다시 빌드하면 코드 수정 없이 반영됩니다. 실제 파일이 없거나 디코딩에 실패하면 `public/assets/fallback/` 및 합성 오디오·자막으로 안전하게 대체됩니다.

## 새 에피소드(EP.10+) 추가 방법

엔진(`src/engine/game.ts`)과 UI(`src/App.tsx`)는 특정 편·장소 ID에 의존하지 않으므로, 새 데이터를 정의하고 `src/episodes/index.ts`의 `episodeList`에 등록하는 것만으로 편을 추가할 수 있습니다.

1. `src/episodes/ep10/index.ts` (또는 `src/episodes/series.ts`)에 `Episode` 객체를 작성합니다.
2. 배경 좌표는 `640×320` 기준이며 좌측 상단이 `[0, 0]`입니다. `walkArea`는 둘레 순서의 볼록 다각형 꼭짓점으로 적고, `spawn`과 오브젝트의 `approach`는 반드시 `walkArea` 내부에 둡니다.
3. 점수 중복 지급을 막기 위해 `points`가 있는 규칙에는 고유 `flag`를 함께 지정하고, 챕터당 점수 합계가 `100`이 되도록 맞춥니다.
4. `src/episodes/index.ts`에 새 편을 등록한 뒤 `npm test`로 데이터·좌표·에셋·100점 합계를 검증합니다.

```ts
import { asset, type Episode } from '../engine/types'

export const ep10: Episode = {
  id: 'ep10',
  number: '10',
  year: '2027',
  title: '새 에피소드 제목',
  date: '2027.05.01',
  start: 'street',
  opening: 'opening',
  ending: { title: '사건 해결', text: '마무리 설명.', foot: '여운 문장.' },
  initialItems: [],
  player: {
    idle: asset('characters/ep09/bonggu-idle.png', 'bonggu-idle.png'),
    talk: asset('characters/ep09/bonggu-talk.png', 'bonggu-talk.png'),
    walk: asset('characters/ep09/bonggu-walk.png', 'bonggu-walk.png'),
    frames: 4,
    size: [52, 66],
  },
  actors: {
    helper: {
      idle: asset('characters/stationmaster/idle.png', 'master-idle.png'),
      talk: asset('characters/stationmaster/talk.png', 'master-talk.png'),
      size: [49, 80],
    },
  },
  scenes: {
    street: {
      name: '청산 거리',
      background: asset('backgrounds/ep09/first.png', 'station.png'),
      music: '/assets/music/ep09.ogg',
      spawn: [80, 269],
      walkArea: [[30, 214], [610, 214], [624, 299], [18, 299]],
      objects: [
        { id: 'memo', name: '수상한 메모', area: [100, 160, 80, 50], approach: [140, 240] },
        { id: 'npc', name: '동네 주민', area: [395, 144, 62, 90], approach: [379, 244], actor: 'helper' },
      ],
    },
  },
  items: {},
  dialogues: {
    opening: [{ speaker: '봉구', text: '새로운 단서가 보인다.' }],
    readMemo: [{ speaker: '봉구', text: '메모에 시간이 적혀 있다.' }],
    solve: [{ speaker: '동네 주민', text: '그 시간이라면 내가 본 적이 있지.' }],
  },
  rules: [
    { scene: 'street', target: 'memo', verb: '보기', dialogue: 'readMemo', flag: 'memoRead', points: 50 },
    { scene: 'street', target: 'npc', verb: '대화', requires: ['memoRead'], dialogue: 'solve', flag: 'solved', points: 50, complete: true },
  ],
  hints: [
    { until: 'memoRead', guide: { target: 'memo', verb: '보기', instruction: '수상한 메모를 살펴보자.' }, text: ['메모에 단서가 있다.', '‘보기’로 메모를 누르자.'] },
    { until: 'solved', guide: { target: 'npc', verb: '대화', instruction: '동네 주민에게 물어보자.' }, text: ['주민이 알고 있을 것이다.', '‘대화’로 주민을 누르자.'] },
  ],
}
```
