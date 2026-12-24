# DEMOLITION · 도시 파괴

## 오늘의 도전

웹 주소 뒤에 `#daily`를 붙이면 무극의 세 번 공격 도전이 열립니다. 한국 시간 자정에 도시가 교체됩니다. 같은 브라우저와 사이트에서만 기록이 이어지며, 하루에 여러 번 완료해도 연속 일수는 한 번만 올라갑니다. `node daily-test.cjs`로 두 언어와 날짜 전환을 검증합니다.

GA4 분석 시 첫 방문일별로 사용자를 묶고 게임 진입과 재방문을 구분합니다. 같은 기간과 유입 경로에서 변경 전후를 비교하고, 횟수 대신 해당 단계를 경험한 사용자 수를 사용합니다.

- 첫 진입은 `play_click` → `game_ready`로 봅니다. 공유 링크로 바로 진입한 방문자는 버튼 클릭을 건너뜁니다.
- 일일 도전은 `challenge_start` → `first_destruction` → `eclipse_complete` → `challenge_complete` 순서로 살펴봅니다. 첫 파괴와 궁극기 완료는 따로 집계합니다.
- `challenge_retry`는 결과 창에서 재도전한 경우, `challenge_link_copy`는 클립보드 복사가 성공한 경우입니다. 복사만으로 실제 추천 유입을 판단할 수 없습니다.
- 다음 날 재플레이율은 첫 플레이 날짜에 `game_ready`를 기록한 사용자 중 다음 날에도 해당 이벤트를 기록한 사용자의 비율입니다. 7일 뒤 재플레이율도 같은 방식으로 비교합니다. 일자 기준은 GA4 속성 시간대를 확인하세요.

Three.js로 만든 3D 도시 파괴 게임입니다. 도시와 병기를 선택하거나 괴수를 직접 조종할 수 있습니다.

## 실행

저장소를 ZIP으로 내려받아 압축을 풀고 `index.html`을 Edge 또는 Chrome에서 여세요. 게임 실행에는 서버나 패키지 설치가 필요 없습니다.

| 키 | 기능 |
| --- | --- |
| WASD / Q·E | 이동 / 회전 |
| 마우스 클릭 | 선택한 무기 사용 |
| B | 괴수 직접 조종 전환 |
| J·K·L·U·I·O / H | 괴수 기술 / 궁극기 |
| M / X | 달 충돌 / 맵 소거 선택 |
| R | 도시 복구 |

## 개발

Node.js 20 이상에서 다음 명령을 실행합니다.

```sh
npm ci
node build.js
```

웹에서는 먼저 가이드가 열리고 #play 링크를 사용하면 게임부터 시작합니다. 바탕화면 파일은 바로 실행됩니다. node build.js 실행 후 index.html, en.html, city-runtime.js, game.js, game-en.js 및 field-로 시작하는 JPG 4장을 같은 폴더에 두세요. 가이드 본문은 field.js, 스타일은 field.css, 화면 전환은 landing.js에서 관리합니다.

Edge가 설치된 환경에서 `node expiry-test.cjs`로 괴수 퇴장을, `node moon-test.cjs`로 달 충돌과 도시 복구를 확인할 수 있습니다.

## 언어와 조명

[한국어](https://leejisung120-hue.github.io/product_builder_practice/) · [English](https://leejisung120-hue.github.io/product_builder_practice/en.html)

상단의 언어 링크로 전환하면 게임이 새로 시작합니다. 해와 달 버튼은 진행 상태를 유지하면서 낮과 밤을 전환합니다. 다크 모드에서는 건물 창문, 가로등과 차량 조명이 켜집니다.

The language link opens a fresh game. Use the sun or moon button to switch between daylight and nighttime without resetting your city. Run `node build.js` to generate both `index.html` and `en.html` using `en.json`. Run `node cycle-test.cjs` to check lighting and language switching in Edge.
