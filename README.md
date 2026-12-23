# DEMOLITION · 도시 파괴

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
