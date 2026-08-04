# DevPet 🐾

DevPet은 테스트·린트·Git 상태를 체력과 경험치로 바꿔 주는 로컬 터미널 펫입니다.

<!-- 데모 GIF 또는 터미널 스크린샷 자리: docs/demo.gif -->

## 빠른 시작

Node.js 20 이상에서 프로젝트 폴더로 이동한 뒤 실행합니다.

```bash
npm install
npm run build
node dist/cli.js init --name 모카
node dist/cli.js check
node dist/cli.js status
```

전역 설치 뒤에는 `devpet init`, `devpet check`, `devpet status`를 사용합니다. `init`은 package.json의 `test`, `lint` 스크립트를 찾아 `.devpet/config.json`을 만들고 상태는 `.devpet/state.json`에 보관합니다. 상태 파일은 개인의 로컬 활동을 담으므로 Git에 커밋하지 마세요.

## 규칙

테스트 통과는 +15 체력·20 XP, 린트 통과는 +10 체력·15 XP입니다. 둘 다 통과하면 15 XP 보너스가 있습니다. 테스트 실패는 -30 체력이며 린트 실패는 오류 수에 따라 최대 -30입니다. 변경 파일과 24시간 이상 지난 커밋은 작은 감점입니다. 같은 관측 결과를 반복해도 XP는 한 번만 지급됩니다.

## 개인정보와 호환성

DevPet은 네트워크나 계정 없이 현재 폴더에서만 동작합니다. 소스 코드, Git 기록, 검사 출력은 외부로 전송하거나 수집하지 않습니다. Windows, macOS, Linux와 Node.js 20 이상을 지원하며, `NO_COLOR=1`을 설정하면 색상을 끕니다.

## 개발

```bash
npm install
npm run typecheck
npm run build
npm test
```

GitHub Actions는 세 운영체제에서 타입 검사, 빌드, 테스트를 실행합니다.

## 로드맵

- 더 다양한 언어 도구 감지
- 터미널 애니메이션과 펫 꾸미기
- 선택적 프로젝트별 규칙

## 기여

이슈나 작은 개선 PR을 환영합니다. 새 기능에는 테스트와 한국어 설명을 함께 추가해 주세요.

## 라이선스

[MIT](LICENSE)
