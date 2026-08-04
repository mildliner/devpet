# DevPet MVP 완료 보고서

## 구현한 기능

- `init`은 펫 이름과 package.json의 test/lint 스크립트를 감지해 `.devpet/config.json` 및 초기 상태를 생성합니다.
- `check`는 셸 없이 npm과 Git을 실행하고, 타임아웃·실행 불가·종료 코드·린트 오류 수를 구분합니다.
- `status`는 저장된 체력, XP, 레벨, 기분, 최근 검사 및 다음 행동을 ASCII 카드로 표시합니다.
- 상태는 검증 뒤 임시 파일 교체 방식으로 저장합니다. 손상 상태는 타임스탬프가 붙은 백업을 남기고 초기화합니다.

## 중요한 설계

점수와 레벨은 `src/core`의 순수 함수로 분리했습니다. 명령 실행·Git·package.json·파일 저장은 어댑터로 분리했습니다. 같은 검사 결과의 JSON 지문은 XP 보상을 0으로 만들어 반복 보상을 막습니다.

## 검증

`npm run typecheck`, `npm run build`, `npm test`를 통과했습니다. `examples/smoke-project`에서 `init`, 실패 린트가 포함된 `check`, `status`를 순서대로 실제 실행했고, 같은 `check` 재실행에서 XP가 `+0`인 것도 확인했습니다.

## 한계와 다음 우선순위

MVP는 package.json의 test/lint 스크립트만 자동 감지합니다. 린트 오류 수는 도구 출력의 일반적인 패턴에서 추출하므로 구조화된 포매터 지원이 다음 우선순위입니다. 데모 GIF는 README의 명시적 자리표시자로 남아 있습니다.
