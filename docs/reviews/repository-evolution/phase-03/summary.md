# Phase 3 Workflow Engineering Synthesis

## 문서 성격과 조사 기준선

이 문서는 Repository Evolution Workshop Phase 3 Day 1~6의 주장과 현재 checkout의 source·Definition·계약을 대조한 종합 기록이다. 학습·조사 문서이며 공식 설계나 정책을 새로 확정하지 않는다. 이번 Day 7에서는 이 파일만 작성한다. 코드, Definition, 계약, 기존 Day 보고서와 GitHub 상태는 변경하지 않았고, 테스트·Workflow·Harness 실행 및 `fetch`도 하지 않았다.

근거는 다음처럼 구분한다.

| 구분 | 의미 |
| --- | --- |
| **현재 source** | 이 checkout의 Definition JSON, JavaScript, Skill, 계약 문서에서 읽은 값과 구현 |
| **계약·사용자 결정** | 문서 또는 이전 대화에 선언된 규칙. 이번에 실행됐다는 뜻은 아님 |
| **fixture/test source** | synthetic 입력과 assertion의 의도. 실행 결과와 구분 |
| **과거 검사 결과** | Day 보고서 또는 PR 본문이 기록한 그 시점의 결과. 현재 checkout에서 재실행한 결과가 아님 |
| **분석·미확인** | source를 연결한 판단 또는 producer·host 실행이 확인되지 않은 범위 |

### Git 기준선

시작 시 관측은 2026-11-25 08:58:43 (Asia/Seoul)이다. 기준선 재확인은 같은 날 09:02 KST에 했으며, 그 사이 Git 상태 변경은 없었다.

| 항목 | 관측값 |
| --- | --- |
| Branch | `docs/repository-evolution-workshop` |
| HEAD | `06f725010ebd57fb8456ae3eaa8307aee6d8f0ee` (`docs: Phase 3 Day 6 보고서 경로와 후속 상태 반영`) |
| 작업 트리 | 시작 시 `git status --short` 비어 있음 |
| Local `main` | `cdab1a11b94002ac6d5c20ff7f5bbba196fa1794` |
| Cached `origin/main` | `cdab1a11b94002ac6d5c20ff7f5bbba196fa1794`, local `main`과 같음 |
| Upstream | `origin/docs/repository-evolution-workshop` → `06f725010ebd57fb8456ae3eaa8307aee6d8f0ee` |
| `main...HEAD` | `0 24`; 현재 문서 branch가 local `main`보다 24 commits 앞섬 |
| Branch 차이 | `main...HEAD`의 변경 파일 26개가 workshop/review 문서다. Workflow source 변경으로 해석하지 않음 |
| Remote freshness | fetch하지 않았다. cached `origin/main`과 upstream ref는 원격의 현재 최신 상태로 단정할 수 없음 |

Phase 계획의 이전 Day 입력 목록은 `01-definition-inventory.md`를 가리키지만, 현재 실제 파일은 `docs/reviews/repository-evolution/phase-03/01-workflow-definition.md`다. 종합은 실제 파일을 읽어 사용했고 계획 문서는 수정하지 않았다.

### Day별 테스트·실행 이력

fixture/assertion을 읽은 것과 테스트를 실행한 것은 별개다. 아래 결과는 각 Day 보고서에 적힌 범위에 한정한다.

| Day | 테스트 실행 여부와 기록된 결과 | 범위 한계 |
| --- | --- | --- |
| 1 | 실행하지 않음 | Definition·adapter·validator·evaluator와 fixture/test source 정적 조사. Workflow, 재개, GitHub 변경도 실행하지 않음 |
| 2 | 실행하지 않음 | observation/normalization source와 synthetic 사례를 읽음. evaluator/normalizer, GitHub 조회와 fetch 미실행 |
| 3 | 실행하지 않음 | evaluator·CLI·테스트 미실행. Day 2에서 찾은 routing provenance test 입력은 이후 contract 형식으로 고쳤지만 그 테스트는 실행하지 않음 |
| 4 | 최초 정적 조사에서는 실행하지 않음. 후속 source 변경 뒤 Day 4 보고서가 composition mock test 9개, `all-fixtures.test.mjs` 120개, `reference-boundary-contract.test.mjs` 17개, `skill-structure-contract.test.mjs` 5개 통과를 기록함. JSON parse, `node --check`, `git diff --check`도 기록함 | composition 검사는 mock provider를 통해 helper→adapter→evaluator→handoff를 통과시킨 로컬 검사. live GitHub/log provider, 외부 host dispatch, 실제 Workflow start/resume은 검증하지 않음. 정확한 실행 시각과 최종 검사 HEAD는 보고서에 기록되지 않음 |
| 5 | 실행하지 않음 | contract·Definition·Skill·fixture/test source만 읽음. Workflow/Harness, GitHub read/write, 파일 실행, fetch 미실행 |
| 6 | 실행하지 않음 | 중단·재개·취소 계약을 정적으로 추적. Workflow/Harness, GitHub read/write, fetch 미실행 |
| Day 7 | 실행하지 않음 | 이번 작업은 문서·source 정적 대조 및 read-only GitHub PR 조회에 한정 |

PR #140 로컬 검사 기록은 Day 1~6의 Workflow 검증과 별도다. PR 본문에는 `node .codex-dist/skills/github-agentic-loop/tests/skill-quality/reference-boundary-contract.test.mjs` 18개 통과, `node .codex-dist/skills/github-agentic-loop/tests/workflow-definition/all-fixtures.test.mjs` 121개 통과, `git diff --check` 통과가 적혀 있다. 기록된 변경 범위는 `pr-creation`을 `pr-request`로 이름·경로 변경하고 연결 참조, `implementation.json`의 Skill 참조, 관련 fixture/test, 설치·제거 처리를 정렬한 것이다. PR 생성 시각은 2026-11-23 17:14:01 KST이며, 로컬 검사 실행 로그의 별도 시각은 남아 있지 않다. 이 시각을 테스트 실행 시각으로 간주하지 않는다.

2026-11-25 09:01 KST의 read-only GitHub 조회에서 PR #140은 `MERGED`, merge commit은 `cdab1a11b94002ac6d5c20ff7f5bbba196fa1794`로 관측됐다. `statusCheckRollup`은 빈 배열이었고 `gh pr checks 140`은 “no checks reported”를 반환했다. GitHub에 별도 CI check가 없었다. PR #140의 검사 범위는 Skill 이름/참조와 fixture 정렬이며, Workflow transition, 사용자 결정, 재개/취소 또는 host dispatch 검증으로 사용하지 않는다.

## 현재 Workflow Definition 구조

현재 checkout의 다섯 Definition JSON을 직접 읽어 inventory했다. 아래 수는 읽기 전용 JSON inventory이며 validator 또는 테스트 실행 결과가 아니다. 현재 총 94 facts와 70 transition/action nodes다. Day 1 보고서의 inventory(97 facts, 72 nodes)는 이후 source 정렬 전 값이므로 현재 값으로 인용하지 않는다.

| Workflow | 현재 facts / nodes | 주요 경로와 terminal |
| --- | ---: | --- |
| `feature-proposal` / `FP-1` | 6 / 8 | 초안·이슈 생성·방향 반영 뒤 `do_not_proceed`는 `FP-5`→`FP-8`; 정책검토/기능변경은 각각 `FP-6`/`FP-7`에서 원본 이슈 종료까지 확인하고 terminal 완료. 후속 Workflow 선택은 Definition edge가 아니라 완료 후 orchestration handoff |
| `policy-review` / `PR-1` | 17 / 12 | 정책 설계·반영 뒤 전환 방향 결정. 기존 대상이면 정확한 Issue 관계를 `PR-9`에서 기록하고 `PR-10`에서 원본 종료, `PR-11`에서 동일 대상 갱신 후 종료. 신규 대상이면 `PR-10`에서 원본 종료 후 `PR-12`로 종료하고 orchestration이 `feature-change`를 시작 |
| `feature-change` / `FC-1` | 15 / 7 | 직접 요청 또는 상위 Workflow 출처에서 시작해 계획 승인·반영. `FC-5`가 구현 시작, 계획 작업 merge, 완료 항목 반영을 기다리고 `FC-6`에서 원본 이슈 종료, `FC-7` terminal |
| `feature-fix` / `FF-1` | 12 / 8 | 원인 조사·해결 계획 승인·반영 뒤 `FF-6`에서 구현 시작, 계획 작업 merge, 완료 항목 반영을 기다리고 `FF-7` 이슈 종료, `FF-8` terminal |
| `implementation` / `FI-1` | 44 / 35 | branch/계획, work-unit 반복, PR 생성, review/feedback 반복, merge 결정, merge·사후 반영. `FI-36`은 `implementation_completed=true` 및 선행 조건이 참일 때 terminal |

근거: `.codex-dist/skills/github-agentic-loop/definitions/{feature-proposal,policy-review,feature-change,feature-fix,implementation}.json`; Day 4의 이후 source 정렬 기록은 `04-workflow-composition-routing.md`의 “결정과 현재 source의 차이” 절이다.

각 Definition은 workflow 단위로 닫힌 fact domain, entry ID, transition 배열을 가진다. 각 transition에는 `task_action_id`, `normalized_fact_conditions`, `user_decision_options`, `completion_predicate`, `executor_reference`, `next_transition_rules`가 있다. Boolean/enum fact의 유한 domain을 사용하고, 빈 `next_transition_rules`가 terminal 표시다. `task_action_id`는 Definition 내부 node/action ID이며 workflow 간 route ID가 아니다. `executor_reference`는 직접 실행 주체를 가리키는 문자열 또는 `null`이고 registry 검증을 뜻하지 않는다. 근거: `references/workflow-definition-contract.md`와 위 Definition 파일들.

## Observation → Normalization → Evaluation 근거

현재 source가 선언·구현하는 데이터 흐름은 다음과 같다.

```text
Codex orchestration / observation producer
  → GitHub·local·user·skill evidence를 담은 typed observation
  → runWorkflowObservationCycle: request/baseline/source 확인, GitHub와 log 결과 조합
  → workflow별 adapter와 공통 normalizer: fact/domain/provenance/evidence 검증
  → validateWorkflowDefinition + evaluateWorkflowDefinition
  → 단일 action_required / completed / stopped 결과
  → 결정 대기 또는 구조화 실행 → 결과 상관 → 새 관측과 재평가
```

- Observation producer가 원본 상태를 읽고 fact 후보와 `source_kind`, `source_reference`, `field_reference`를 만든다. Adapter는 raw GitHub API parser가 아니며 원본의 진위를 독립적으로 확인하지 않는다.
- `runWorkflowObservationCycle`은 provider로부터 GitHub 상태 요약과 workflow log 결과를 주입받는다. `request_id`와 `target_baseline`, provider/read-only/source provenance를 확인하고, 같은 fact가 상충할 때 GitHub 상태를 우선한다. 이 함수는 GitHub나 파일을 직접 읽지 않는다.
- Workflow별 adapter는 fact ID와 허용된 source kind 및 일부 source reference 규칙을 확인한다. 공통 normalizer는 Definition domain의 type/value, 중복 observation, evidence 누락 등을 검사하며 오류가 있으면 partial normalized state를 사용하지 않는다. 관측되지 않은 fact는 생략할 수 있다.
- Validator는 닫힌 구조, ID/domain, expression reference, completion satisfiability, edge·도달성·terminal path와 조건부 분기의 선언 domain coverage를 검증한다. Evaluator는 정의된 Definition과 partial normalized fact state의 현재 task를 계산한다. 둘 다 외부 IO나 side effect가 없다.
- Evaluator는 evidence를 입력으로 받지 않는다. provenance 보장은 adapter 경계까지이며, 평가 결과가 원본 근거를 다시 입증하지 않는다.

근거: `scripts/workflow-definition/{composition-runtime,workflow-state-adapter,normalized-fact-adapter,validator,evaluator}.mjs`, `references/{state-observation-contract,normalized-fact-adapter-contract,workflow-definition-contract}.md`, `github-agentic-loop/SKILL.md`.

## 단일 전이와 완료 판정

Evaluator는 현재 task의 `normalized_fact_conditions`를 확인한 뒤 `completion_predicate`를 판정한다. 미완료 task는 `action_required`와 task ID·선택지·executor·predicate를 반환한다. 완료되면 `next_transition_rules` 중 정확히 하나가 일치해야 다음 task로 진행한다. 0개·복수 일치, 잘못된 Definition/state, 현재 task 불일치, cycle 등은 `stopped`다. 완료 predicate가 참이고 edge 목록이 비어 있을 때에만 `completed` terminal을 반환한다. Validator의 정적 coverage와 evaluator의 실제 partial state 검사가 서로 다른 입력 단계에서 이 fail-closed 규칙을 적용한다.

명시적 `false`와 누락은 다르다. 누락 fact는 허용되는 partial state일 수 있으며 `equals false`와 같지 않다. 조건이 충족되지 않으면 `action_required` 또는 현재 task 조건 불일치에 따른 `stopped`가 나온다. `action_required`/`stopped` 결과는 항상 어느 fact가 원인인지 알려주지 않으므로 원인 분석은 observation/evidence 쪽에서 해야 한다.

비종료 `executor_reference=null` task는 합법 입력이다. 예를 들어 `FC-5`, `FF-6`, `FI-2`, `FI-34`는 외부 완료 fact 또는 결정 대기와 결합할 수 있다. 그러나 `null`이고 선택지도 없는 일반 task를 host가 어떻게 응답·재개해야 하는지는 source contract가 모든 경우에 동일한 의미로 정하지 않는다. 실제 정지 incident는 확인되지 않았다.

## 워크플로 간 전환과 공통 `implementation`

Evaluator는 단일 Definition만 평가한다. Definition에는 다른 `workflow_id`로 가는 edge가 없고, 후속 Workflow를 고르는 것은 `github-agentic-loop` Skill과 completion 후 handoff의 책임이다. 현재 `composition-runtime.mjs`는 주입된 관측에서 현재 Definition을 정규화·평가하고, 완료 결과에 맞는 successor 또는 parent re-evaluation 정보를 반환한다. 실제 provider binding과 반환된 workflow/child 요청 dispatch는 host 책임이며 저장소 source로 실행을 확인하지 않았다.

- 1:1 successor는 기존 Workflow와 원본 Issue의 반영·종료가 확인된 뒤 orchestration이 후속 Workflow를 시작하는 close-first 구조다. `feature-proposal`의 `FP-6`/`FP-7` 완료 뒤 `policy-review` 또는 `feature-change` 중 하나를 시작한다.
- `policy-review`의 기존 대상 경로는 정확한 대상 Issue ID를 사용자 결정으로 받고 GitHub related-issue 관계를 저장·재관측해 같은 대상을 유지한다. `PR-9` 관계 기록 → `PR-10` 원본 종료 → `PR-11` 대상 갱신 순서로 끝난다. 신규 대상은 `PR-12` 종료 후 orchestration이 `feature-change`를 시작하고 새 이슈 생성은 그 Workflow가 담당한다.
- `feature-change`/`feature-fix`는 구현 상세를 부모 Definition에 복제하지 않는다. 부모는 `implementation_flow_started`, `all_planned_work_units_merged`, `all_completion_items_reflected` aggregate facts로 공통 `implementation` 완료를 확인한 뒤 자기 원본 Issue의 종료를 판단한다.
- 승인된 구현 계획의 실행 단위와 병렬 그룹은 사용자가 승인한 계획을 따르며, `selectNextImplementationGroup`은 현재 그룹이 모두 끝나기 전 다음 그룹을 내지 않는 순수 계산 helper다. 실제 child workflow 시작·결과 수집은 host 책임이다.
- `FI-36` 완료 뒤에는 parent context가 요청, 원본 Issue 및 implementation unit과 일치할 때 부모 Definition을 entry부터 다시 평가한다. 실제 host가 이를 dispatch하는 것은 mock test 범위 밖이다.

근거: `github-agentic-loop/SKILL.md`의 “Workflow 간 전환”, `scripts/workflow-definition/composition-runtime.mjs`, `definitions/{feature-proposal,policy-review,feature-change,feature-fix,implementation}.json`, `04-workflow-composition-routing.md`.

## 사용자 결정과 실행 책임

전용 artifact Skill은 초안·후보·분석 결과를 반환하고 사용자 결정을 대신하지 않는다. `user_decision_options`가 있으면 유효 입력을 기다리고 completion fact는 결정 뒤에만 둔다. 승인된 결정·계획과 `request_id`, 대상, `target_baseline`, immutable request values, 사전조건, 사후조건, verification criteria, 실행 주체·권한·도구 조건으로 하나의 구조화 실행 요청을 만든다.

`github-simple-executor`는 확정된 비파일 단순 상태 변경을, `workflow-code-editor`는 파일 변경 경로를 맡는다. 파일 작업은 실행 전에 `target_harness` 또는 허용된 `general_code_change` 중 하나를 선택한다. 선택된 경로가 시작된 뒤 실패했다고 다른 경로로 자동 fallback하지 않는다. 실행 성공은 요청·결과 상관, 범위, postcondition, verification 조건을 모두 충족해야 하고, 그 뒤 새 상태를 관측해 Definition을 재평가한다. 이 책임 경계는 계약 및 Skill에 선언돼 있으나 이번 Day 7에서 실행하지 않았다.

이 저장소 source에는 composition observation provider가 주입되지만 실제 GitHub/log reader, Codex host caller, Skill tool dispatch, mutation 결과를 확인하는 외부 caller는 포함돼 있지 않다. Day 5의 사용자 전제에 따르면 이 환경에서는 Codex orchestration이 그 연결을 맡는다. 이를 source 결함이나 미완료 책임으로 간주하지 않는다.

## 중단·재개·취소 및 회귀 근거

- 진행 중 action을 완료한 뒤에는 최신 상태를 다시 관측하고 같은 `task_action_id`로 평가한다. 중단 후 명시적 재개는 저장된 action ID를 권위 있는 pointer로 쓰지 않고 Definition entry부터 최신 fact로 평가한다. 로그는 보조 기록이고 GitHub 상태와 충돌하면 GitHub를 우선한다.
- `request_id`, `target_baseline`, source provenance가 빠지거나 다르면 composition runtime은 evaluator 전에 `stopped`를 반환한다. evaluator는 현재 조건·완료·edge 문제를 fail-closed한다. 실행 결과 mismatch나 postcondition 실패는 성공 또는 다음 전이로 처리하지 않는다는 계약이다.
- `FI-34`는 `merge_confirmed`만 완료 조건으로 삼고 `merge_deferred`는 선택된 fact로 남아 `action_required`에서 같은 task에 머문다. 사용자는 이를 자동 전이·병합·terminal 완료가 아닌 보류로 결정했다. 별도 사용자 재개와 유효한 새 `merge_confirmed`가 관측되면 `FI-35`부터 재평가한다. 다만 과거 `merge_deferred`와 새 재개 입력을 provider가 하나의 현재 fact로 합성·교체하는 규칙은 구체화돼 있지 않고 실행 사례도 없다.
- Definition/evaluator에는 전역 cancellation input, `cancelled` status 또는 일반 cancellation transition이 없다. `feature-proposal`의 `do_not_proceed`는 정상 업무 분기이고 `merge_deferred`는 보류다. 실제 cancel incident 없이 이를 새 상태 모델 요구로 승격하지 않는다.
- fixture/test source는 definition validation, explicit false/missing, zero/multiple edge match, loops, close-first, target relation, parent re-evaluation, plan group barrier, `FI-34` deferred/confirmed 결과를 다루도록 작성됐다. 이는 검증 의도이지 현재 통과 결과나 live runtime 증거가 아니다.

## 확인된 강점

1. **상태와 전이가 명시적이다.** 닫힌 finite fact domain, task 조건, completion predicate, 사용자 선택, executor reference와 edge를 JSON에서 추적할 수 있다.
2. **정적 정의 오류와 입력 상태 판단이 나뉜다.** Validator는 domain·graph·조건 coverage를 점검하고 evaluator는 실제 normalized state에서 0개/복수 edge 등을 다시 거부한다.
3. **Observation provenance와 결정 경계가 있다.** Adapter는 source kind·evidence·domain을 검증하고 유효하지 않은 입력은 partial state로 계속 평가하지 않는다. 선택이 필요한 action은 확정 전 진행하지 않는다.
4. **판단과 side effect가 분리된다.** Adapter/evaluator는 순수 계산이다. GitHub/file mutation은 별도 실행 주체가 고정된 범위와 baseline으로 처리하고 결과를 재관측하게 설계돼 있다.
5. **복합 흐름의 구성이 보인다.** 1:1 successor, 정확한 이슈 관계, 부모 재평가, 승인 그룹 barrier를 `composition-runtime.mjs`가 명시적으로 계산한다. 기존 구조를 새 evaluator나 중앙 계층으로 합칠 필요를 확인한 증거는 없다.
6. **중단·재개·완료가 구별된다.** `action_required`, `stopped`, terminal `completed`와 사용자의 `merge_deferred` 의미를 같은 상태로 취급하지 않는다. 최신 GitHub 상태를 정본으로 재관측하도록 선언한다.

## 재현된 활성 문제

Day 1~6 보고서와 현재 source를 대조해 **재현된 활성 Workflow correctness 오류는 확인되지 않았다.** 단, Day 7 및 Day 1~3·5~6은 테스트나 workflow를 실행하지 않았고, Day 4·PR #140의 검사는 mock/로컬 fixture 범위였다. 따라서 “runtime 정상 동작이 검증됐다”는 결론은 아니다.

분류를 분명히 하면, **재현된 correctness 오류는 없음**, **Phase 3에서 측정된 운영 비용도 없음**, **수동 진단·host 재개 지연 가능성은 미측정 가설**, **동시 `request_id` 보장과 log 이식성은 Phase 2에서 사용자가 수용·보류한 한계**다. 가능성만으로 문제나 비용이 실제 발생한 것으로 기록하지 않는다.

Day 2에서 발견한 `feature-change.test.mjs` provenance 입력과 `state-observation-contract.md`의 불일치는 당시 test source 문제였다. Day 3 뒤 test input을 synthetic `request_id`와 `routing_check.<fact_id>` reference에 맞게 고쳤고 현재 checkout도 그 형식이다. 해당 correction은 실행하지 않았으며 실제 observation producer의 provenance 생성은 미확인이다. 이를 활성 runtime bug로 승격하지 않는다.

## 수용된 한계와 미관측 가설

| 항목 | 분류와 근거 | 영향·현재 처리 |
| --- | --- | --- |
| 원자적 동일 `request_id` 선점 | Phase 2에서 드문 상황으로 보고 조사·구현을 보류하기로 한 사용자 범위 판단. 계약상 atomic claim은 있으나 repository helper/동시 충돌은 관측하지 않음 | 동시 중복 실행 방지를 보장한다고 말하지 않는다. 실제 충돌 incident가 생기면 재검토 |
| 추가 trace/log 수집·중앙 저장 | Phase 2에서 수집·보존 확대를 하지 않기로 결정. local ignored log는 다른 clone으로 자동 전달되지 않음 | 한계를 수용한다. 반복 recovery 실패나 cross-host 요구가 없는 상태에서 recorder·DB를 제안하지 않음 |
| Harness와 Workflow 중앙 계층·공통 state schema | 서로 다른 정본과 책임을 유지한다는 기존 판단. cross-runtime state loss/중복 side effect 미관측 | 재제안 근거 없음. Phase 2의 제외 범위를 유지 |
| Raw GitHub mapping / 실제 host provider | adapter는 typed observation을 검증하지만 raw API observer와 외부 host caller는 이 source에 없음. mapping incident는 미관측 | 외부 책임 경계를 결함으로 보지 않는다. 실제 잘못된 mapping·dispatch 사례가 생기기 전 parser/wrapper를 제안하지 않음 |
| non-terminal `executor_reference=null`의 host 응답 | contract는 합법값을 허용하지만 모든 null action의 진행·대기 semantics를 통일해 명시하지 않음 | 가능한 coordination 모호성. 실제 stalled run·잘못된 전이는 관측되지 않아 보류 |
| 재개 시 기존 사용자 결정의 supersession | `FI-34` 과거 `merge_deferred`와 새 입력을 provider가 교체하는 source 규칙·실행 trace 미확인 | stale fact가 남으면 결정 단계에 머물 수 있으나 이를 겪은 runtime incident는 없음. host observation assembly 검증 후보 |
| 취소 상태 | 전역 `cancelled` 입력/status 없음 | 누락 그 자체로 결함은 아니다. 실제 cancel 요구/incident 없이 상태 모델을 확장하지 않음 |

### 근본 원인 판단

재현된 runtime incident가 없으므로 활성 runtime 결함의 근본 원인을 주장할 수 없다. 확인된 과거 mismatch의 직접 원인은 `feature-change.test.mjs`의 synthetic provenance reference가 observation contract와 달랐던 test source 정렬 문제였고, test input은 수정돼 있다. `null` action 처리, 재개 입력 우선순위, 실제 provider/dispatch의 불확실성은 contract 및 host 경계에서 구체 실행 증거가 없는 상태다. host source 부재를 코드 결함으로 해석할 근거는 없다.

## 변경 유형별 개선 후보

각 항목의 영향·회귀 위험·남은 질문·미변경 비용을 적었다. 이는 후보 분류이며 이번에 구현하거나 공식 정책으로 확정하지 않는다.

### 즉시 수정

- **열린 source 수정 후보 없음.** Day 2 test provenance 차이는 후속 source 변경으로 현재 checkout에 정렬돼 있다. 재수정은 하지 않는다. 회귀 위험은 실행되지 않은 해당 assertion 및 실제 producer와의 연결이 남아 있다는 점이다. 구체 확인은 아래 별도 검증 후보에 둔다. 이를 다시 바꾸지 않을 때의 비용은 현재 미검증 상태가 유지되는 것이며, 잘못된 runtime mapping 비용은 관측되지 않았다.

### 정책 검토

- **새 정책 검토 후보 없음.** label 기반 유형 선택, close-first route, 정확한 기존 Issue 관계, 승인된 implementation group, entry부터 재개, `merge_deferred`의 보류 의미는 이전 사용자 결정으로 기록돼 있고 현재 source/계약에 반영돼 있다. 이번에 새 정책 결정을 만들 근거는 없다. Phase 8은 승인·권한·위험 정책 승인 검토이며 이번 Phase 3의 contract/current-source 검토와 구분한다. 실제 incident 없이 승인 단계·권한 체계·실행 wrapper를 제안하지 않는다.

### 기능 제안

- **기능제안 #139 — 미확정 상태 유지.** Day 5 기록은 문서 책임 경계 제안을 미확정 기능제안으로 남긴다. 영향은 Phase 4에서 skill boundary 논의의 입력이 될 수 있다는 점이다. 지금 정책/구현 지시로 승격하면 제안 상태와 결정을 혼동할 위험이 있다. 무엇을 공식화할지, 별도 승인·Issue 절차가 필요한지는 미해결이다. 변경하지 않을 때의 비용은 해당 아이디어의 결정이 늦는 정도이며 동작 결함은 확인되지 않았다. 이번에는 GitHub Issue #139를 조회·수정하지 않았고 새 Issue도 만들지 않았다.

### 보류

| 후보 | 근거·영향 | 회귀 위험 | 미해결 질문 | 변경하지 않을 때의 비용 |
| --- | --- | --- | --- | --- |
| `FI-34` 재개에서 과거·새 user fact 교체 순서 | Definition은 deferred/confirmed를 구별하지만 provider의 입력 supersession은 미확인. 잘못 구성되면 명시적 재개 뒤에도 대기하거나 stale 선택을 재사용할 수 있음. 사례는 없음 | source 우선순위를 성급히 고정하면 새 결정을 잃거나 과거 결정을 잘못 지울 수 있음 | 재개 요청의 user observation이 기존 log fact를 어떻게 대체하는가? | 문제가 나타나기 전까지는 추가 구현 없음. 실제 재개 시 observation source 확인 비용이 남음 |
| null executor와 원인 진단 | 합법적인 null action의 host 응답과 `action_required`의 누락 원인 설명은 현재 공통 규칙이 제한적 | evaluator output/status를 늘리면 기존 caller와 fixtures의 응답 분기를 바꿀 수 있음 | 어떤 null task가 외부 사실 대기이고 어떤 task가 primary 조율인가? 실제 혼동 사례가 있는가? | 해당 action이 막히면 사람이 contract와 evidence를 수동 확인할 수 있음 |
| 정확한 target relation·parent handoff의 실제 host 연결 | composition mock은 helper 경로를 다루지만 Issue relation writer/reader, 실제 child dispatch와 결과 producer는 확인하지 않음 | 통합 검증에는 GitHub 대상 변경과 cross-workflow 상관이 필요하고, fixture만으로 host 위험을 닫을 수 없음 | 선택한 Issue ID가 `PR-9` 요청·relation·`PR-11` 대상에서 계속 동일한가? `FI-36` 이후 부모 facts는 누가 생성하는가? | 실제 host 연결에 문제가 있으면 잘못된 대상 또는 지연된 부모 완료가 가능하지만, 관측된 실패는 없음 |
| 전역 cancel 상태 도입 | 현재 모델에 없음. 실제 incident나 요청은 제시되지 않음 | 새 terminal/state semantics는 보류·중단·정상 종료 및 재개와의 호환성을 넓게 바꿈 | 실제 사용자 업무에서 지속 가능한 취소/폐기 의미가 필요한가? | 지금은 `stopped`·보류의 현재 경계를 유지하며 별도 cancel 표현이 없음 |
| 동시성·로그 확장 | Phase 2에서 낮은 발생 가능성으로 동시성 조사 보류, 추가 log 수집·보존을 명시적으로 제외 | 재제안하면 기존 범위 결정과 운영 정본을 불필요하게 바꿀 수 있음 | 실제 중복 실행 또는 cross-host 복구 실패가 새로 발생했는가? 현재 보고서에는 없음 | 계약상 atomicity의 host owner는 여전히 저장소에서 보이지 않고 local log는 clone 간 공유되지 않음. 이는 수용된 한계로 유지 |

## 확정된 사용자 결정과 공식 반영 상태

아래는 Day 4~6에서 이미 기록된 결정과 현재 checkout의 반영 여부다. Day 7이 새 정책을 승인한 것은 아니다.

| 이전 사용자 결정 | 현재 source/계약 반영 | 실행 증거 한계 |
| --- | --- | --- |
| Workflow 유형은 issue label 하나로 선택하며 title prefix는 무시 | `github-agentic-loop/SKILL.md`, issue/template reference·templates가 label-only 기준으로 정렬됨 | runtime label/title 충돌 입력은 이번에 실행하지 않음 |
| 1:1 후속 흐름은 기존 Workflow 종료 후 host가 시작. 1:다 구현은 부모를 유지하고 승인된 execution group대로 진행 | orchestration Skill, structured execution/artifact 계약, `composition-runtime.mjs`의 successor/parent/group 산출에 반영됨 | 실제 child start와 group 실행 host는 미관측 |
| policy review 기존 대상은 정확히 선택·관계 기록 후 원본 종료·대상 갱신, 새 대상은 `PR-12` 종료 뒤 feature-change 시작 | `policy-review.json`, state/structured execution contract, orchestration Skill 및 mock test source에 반영됨 | 실제 Issue relation mutation/read와 후속 dispatch는 미검증 |
| 중단 후 재개는 최신 관측과 Definition entry부터 평가. 구현 완료는 부모 이슈 자동 완료와 같지 않음 | `github-agentic-loop/SKILL.md`, structured execution contract, `composition-runtime.mjs` 및 parent context test source에 반영됨 | 실제 재개와 parent host dispatch는 미검증 |
| FI-34의 `merge_deferred`는 그 상태로 보류하며 취소나 terminal 완료가 아님 | `implementation.json`, `user-decision-contract.md`, Day 6 report에 반영됨 | Day 6도 정적 조사였고 새 사용자 결정이 old fact를 대체하는 실행 경로는 미검증 |
| PR Skill을 `pr-creation`에서 `pr-request`로 이름 변경 | PR #140 merged; 현재 checkout은 merge commit을 포함하고 새 참조를 사용 | PR #140은 이름/참조 정렬 범위. transition/resume 검증 아님. GitHub 별도 check 없음 |
| 기능제안 #139 | 미확정 제안으로만 유지 | Issue 상태 미조회·미변경. 결정 또는 구현 지시가 아님 |

## Phase 4 Skill Engineering 선행 조건

현재 자료만으로 Phase 4를 시작할 수 있다. 새 코드·Definition 변경이나 Phase 8 정책 승인은 선행조건이 아니다. Phase 4는 이 Phase의 workflow semantics를 기준으로 skill engineering evidence를 보강해야 한다.

- **Skill boundary:** `github-agentic-loop/SKILL.md`는 workflow orchestration, 사용자 결정, executor 연결을 맡고, `feature-plan`, `fix-analysis`, `pr-proposal`, `pr-request` 등은 artifact/요청값을 내며 `github-simple-executor`·`workflow-code-editor`가 부수 효과를 맡는다. 실제 산출물·요청 경계를 source에 맞춰 skill별로 대조한다.
- **Description/discovery:** 현재 `github-agentic-loop` description은 workflow 시작·재개 표현을 예로 들고 단일 코드 수정·단순 리뷰·커밋 메시지 요청을 제외한다. PR #140은 PR Skill의 이름·설명을 정렬했으나 host discovery의 precision/recall을 측정하지 않았다.
- **References:** main Skill은 작업 종류별로 읽을 contract/reference를 나눈다. `reference-boundary-contract.test.mjs`와 `skill-structure-contract.test.mjs`는 문구/구조 경계를 검사하는 source-test evidence이지 host가 reference를 실제 선택했다는 증거는 아니다.
- **Tool activation:** `runWorkflowObservationCycle`의 provider와 executor/skill call을 연결하는 실제 host caller는 checkout에 없다. Phase 4는 저장소 local contract 테스트와 Codex host의 skill/tool 선택 관측을 분리해야 한다. 자동 activation의 성공률은 현재 미측정이다.
- **평가 입력:** positive/negative activation prompt, 혼동되는 단일 코드 변경·PR review·workflow resume 요청, 해당 요청에서 필요한 reference/tool, 기대되는 사용자 결정·중단 경계를 포함하는 별도 평가 사례를 마련한다. 아직 activation benchmark나 그 결과는 없다.

### Phase 4 전 별도 검증 후보 — 이번 Day 7에서는 실행하지 않음

| 테스트 대상 | 명령/실행 후보 | 목적과 한계 |
| --- | --- | --- |
| 현재 checkout의 Definition/adapter/evaluator fixture 회귀 | `node .codex-dist/skills/github-agentic-loop/tests/workflow-definition/all-fixtures.test.mjs` | Day 4의 120개 및 PR #140 본문의 121개는 서로 다른 시점 기록이다. 현재 HEAD에서 현재 suite 결과를 다시 고정한다. 이번에는 실행하지 않음 |
| 현재 composition mock 경로 | `node .codex-dist/skills/github-agentic-loop/tests/workflow-definition/workflow-composition-observations.test.mjs` | source correlation, close-first, exact target relation, parent re-evaluation, approved group barrier의 helper 조립 결과를 재확인한다. live provider/host dispatch는 검증하지 않음 |
| FI-34 user decision 재개 입력 | `workflow-composition-observations.test.mjs`에 provider mock 회귀 사례를 추가한 뒤 위 composition 명령 후보로 실행 | 이전 `merge_deferred`를 가진 상태에서 명시적 재개만으로 같은 결정이 유지되는 경우와 새 `merge_confirmed`가 현재 입력으로 주어지는 경우를 구분하고, stale log가 새 결정을 덮지 않는지 확인. 현재 test source에는 decision state 예상 사례가 있으나 provider의 supersession은 실행되지 않음 |
| 실제 skill/tool activation | 깨끗한 host session에서 positive/negative 요청을 제시하고 선택 Skill·참조·tool 호출을 기록하는 수동 평가. 저장소 내 단일 명령은 현재 확인되지 않음 | description 기반 discovery, reference 선택, 혼동 요청의 오활성/미활성을 측정. 이 host-level 평가는 mock composition/test source로 대체할 수 없음 |

### 후속 검증 결과 (2026-12-01)

Day 7 종합 당시 테스트·Workflow를 실행하지 않았다는 기록은 당시 범위를 나타낸다. 아래 검증은 이후 별도 요청으로 수행했다. 실행 기준은 `docs/repository-evolution-workshop@a1e8e6ecf75669a2fbf53ad948e0bcd74f31fcda`이며, Workflow source는 local `main@bd16e933ff64267d65a1a197032fb21a4143b320`와 같다.

| 명령 | 결과 | 범위 |
| --- | --- | --- |
| `node .codex-dist/skills/github-agentic-loop/tests/workflow-definition/all-fixtures.test.mjs` | 통과, 124/124 | 현재 Definition·adapter·evaluator 및 포함된 contract fixture. live provider/host 실행은 아님 |
| `node .codex-dist/skills/github-agentic-loop/tests/workflow-definition/workflow-composition-observations.test.mjs` | 통과, 40/40 | 주입된 mock provider를 통한 composition·정규화·평가 경로. live provider/host dispatch는 아님 |
| `node .codex-dist/skills/github-agentic-loop/tests/workflow-definition/feature-change.test.mjs` | 통과, 10/10 | feature-change Definition, adapter와 synthetic provenance 관측. 실제 producer의 provenance 생성은 검증하지 않음 |

FI-34는 임시 mock provider 조합으로 확인했다. `remaining_feedback_status=all_resolved`와 과거 `merge_deferred`만 제공하면 `action_required / FI-34`, 새 `merge_confirmed`만 제공하면 `action_required / FI-35`가 반환된다. 두 값을 같은 provider 입력에 함께 제공하면 중복 fact로 `stopped / invalid_fact_candidates`가 반환된다. 따라서 evaluator는 하나의 최신 결정 fact가 주어졌을 때 전이하지만, 실제 host가 이전 로그 결정을 새 사용자 입력으로 교체하는지는 확인되지 않았다. 코드나 테스트 파일은 변경하지 않았으며 이는 실제 재개 동작의 통과 근거가 아니다.

Skill 선택은 `codex exec --ephemeral --sandbox read-only`의 독립 세션 2개로 표본 확인했다. feature-proposal 재개 요청은 `github-agentic-loop`, `github-state-summary`, `feature-proposal-triage`와 해당 계약/reference를 선택했다. 독립 커밋 메시지 요청은 `commit` Skill을 선택하고 `github-agentic-loop`를 활성화하지 않았다. 두 probe 모두 실제 GitHub 접근과 도구 호출을 금지한 routing 평가였으므로, 이 결과는 선택 경로의 소표본 증거이며 실제 tool activation, host provider 동작, precision/recall 측정은 아니다.

2026-12-01 08:54 KST의 GitHub 재관측에서 #139, #141, #142, #143, #144는 모두 `CLOSED/completed`; #148은 별도 서식 제안으로 `OPEN`이다. Day 7에 미조회였던 #139는 현재 상태로는 Phase 3의 미결 결정이 아니다. 이슈 상태는 이 조회에서 변경하지 않았다.

### 후속 실제 Workflow 실행 결과 (2026-12-01)

Day 7 정적 조사와 이후 대화형 host 실행은 별도 증거다. 아래는 `.github-agentic-loop/logs/github-workflow-log-2026-12-01.md`와 GitHub 사후 관측을 대조한 결과다.

| 경로 | 실제 관측 | 해석 범위 |
| --- | --- | --- |
| `feature-change` → `implementation` | #148에서 생성된 #149의 `FC149-1` 계획을 반영한 뒤 `FC-5`가 `executor_reference=null` 상태에서 G1 구현 handoff를 계산했고, `FI-1`부터 PR #150까지 진행했다. 병합 뒤 완료 기준을 반영하고 #149를 닫았으며 evaluator는 FC-7·FI-36 완료를 반환했다. | 이 기능변경·구현 경로와 GitHub 상태 반영은 실제 한 번 끝까지 수행됐다. 다른 workflow의 모든 handoff나 host caller 구현 전체를 검증한 것은 아니다. |
| `FI-34` 결정 보류·재개 | PR #150에서 `merge_deferred`를 기록한 뒤, 후속 사용자가 병합을 확정했다. 최신 PR 상태와 해결 thread를 다시 관측하고 squash 병합 및 사후 반영까지 진행했다. 오래된 결정 때문에 흐름이 멈추거나 이전 선택으로 되돌아가는 현상은 관측되지 않았다. | 성공한 재개 사례다. 이전 log fact와 새 user fact를 provider가 내부적으로 조립·대체하는 세부 과정은 실행 로그에 남지 않아 일반적 supersession 동작까지 입증하지는 않는다. |
| null executor | 실제 `FC-5` 구현 handoff와 `FI-34` 사용자 결정 대기 경로가 다음 단계로 진행됐다. 두 경로에서 대기/진행을 잘못 해석하는 문제는 관측되지 않았다. | 이 두 action에 대한 운영 표본이다. `FF-6`, `FI-2` 등 나머지 null executor 경로의 동작까지 일반화하지 않는다. |
| observation/provenance 입력 | `FI-3`에서 `implementation_plan_usable`의 `source_reference`가 `commit-plan`과 달라 `invalid_observations`로 멈췄다. 정정 입력으로 `FI-4`까지 진행한 뒤, 첫 평가에서 `implementation_work_unit_phase`가 누락되어 precondition 불일치가 발생했다. `work_pending` 관측을 보완하자 `FI-5`로 진행했다. | 실제 입력 구성 오류와 fail-closed 정지는 확인됐다. 관측을 바로잡고 재개했으며 evaluator의 잘못된 전이는 관측되지 않았다. 반복 발생 여부와 producer 내부에서 이런 값을 만드는 경로는 미확인이다. |
| source·test 리뷰 결함 | PR #150 리뷰에서 기능제안·기능결함의 원본 관계 기록 전이 누락과 runtime 테스트의 선행 fact 및 집계 runner 등록 누락이 확인됐다. 이를 보완한 뒤 직접 테스트 45/45, 전체 집계 182개 중 176 pass·0 fail·6 skipped로 확인하고 병합했다. GitHub check는 없었다. | 이는 실제 source/test 결함이 수정된 근거다. 테스트 통과는 GitHub check나 live provider 검증을 의미하지 않는다. |
| parent issue 완료와 post-merge | PR #150을 `d8eb735`로 병합하고 local `main`을 fast-forward했다. #149의 `FC149-1` 완료 항목 3개를 반영한 뒤 `CLOSED/completed`로 확인했다. | 실제 #149 흐름의 사후 반영은 완료됐다. Policy Review의 `PR-9`/`PR-11` 정확한 대상 경로나 자동 host가 생성하는 parent fact payload는 이 흐름에서 별도로 계측하지 않았다. |

따라서 후속 로그는 일부 질문에 대한 실제 운영 증거를 추가한다. 대화형 host가 GitHub와 로컬 동작을 수행해 해당 사례를 완료한 사실과, 저장소 내부 composition provider가 같은 동작을 자동으로 수행한다는 주장은 구분한다. Skill 사용도 실제 positive 사례가 추가됐으나, 오활성/미활성을 비교하는 precision·recall 평가는 남아 있다.

2026-12-02 03:09 KST 현재 GitHub 재조회에서 #139, #148, #149는 모두 `CLOSED/completed`다. #139의 미확정 제안을 추가 결정해야 하는 열린 이슈는 현재 없다. #148은 #149의 상위 제안이며, #149와 PR #150의 구현 흐름도 완료됐다.

## 남은 질문과 근거 경로

1. **재개 fact 조립:** #150의 `merge_deferred` 후 `merge_confirmed`는 실제 흐름에서 정상 진행됐다. provider가 날짜별 log와 새 입력을 합치는 내부 세부 동작은 로그에 남지 않았다. 재개 경로를 수정하거나 같은 stale-decision 문제가 다시 나타날 때 provider 입력 회귀 검증을 추가한다.
2. **null executor 응답:** `FC-5`와 `FI-34` 표본에서는 다음 단계 handoff와 사용자 결정 대기가 정상 동작했다. 다른 null executor 경로에서 혼동이 나타나거나 해당 경로를 변경할 때 추가 확인한다.
3. **대상 관계·parent handoff:** #148→#149 및 #149→Implementation/PR #150 흐름은 실제로 완료됐다. Policy Review `PR-9`/`PR-11` 대상 일치와 자동 host가 구성하는 parent fact는 이 실행의 확인 범위 밖이다. 해당 workflow/provider 연결을 검증할 때 확인한다.
4. **provenance 입력:** `FI-3`의 잘못된 `source_reference`와 `FI-4`의 phase 누락은 실제로 재현됐고, fail-closed 후 정정 입력으로 복구됐다. 현재 테스트 source는 수정 후 통과했으나 실제 producer payload 전체가 보존되지는 않았다. 관측 producer를 바꾸거나 동일 오류가 반복되면 회귀 사례로 검증한다.
5. **Skill activation 평가:** 실제 업무 흐름과 두 개의 독립 세션에서 positive 선택이 관측됐다. negative prompt, 오활성/미활성률은 측정하지 않았다. Phase 4에서 변경 전 baseline과 변경 후 결과를 비교한다.
6. **Issue #139:** Day 7 당시 미확정 제안으로 기록됐으나 현재 GitHub 상태는 `CLOSED/completed`다. 이 이슈에 대한 추가 결정은 대기 중이지 않다.

주요 근거 경로:

- Workshop 기준: `docs/workshops/repository-evolution/{README.md,roadmap.md,execution-guide.md,phases/phase-03-workflow-engineering.md}`
- Phase 2 범위 판단: `docs/reviews/repository-evolution/phase-02/summary.md` — 중앙 계층, 동시 `request_id`, log extension 제외/수용
- Phase 3 Day 입력: `docs/reviews/repository-evolution/phase-03/{01-workflow-definition,02-state-observation-normalization,03-transition-evaluation,04-workflow-composition-routing,05-user-decision-execution-boundaries,06-resume-cancellation-regression}.md`
- Definition·평가: `.codex-dist/skills/github-agentic-loop/definitions/*.json`, `.codex-dist/skills/github-agentic-loop/scripts/workflow-definition/{validator,evaluator,workflow-state-adapter,normalized-fact-adapter,composition-runtime}.mjs`
- Skill·계약: `.codex-dist/skills/github-agentic-loop/SKILL.md` 및 `references/{workflow-definition-contract,normalized-fact-adapter-contract,state-observation-contract,user-decision-contract,structured-execution-contract,artifact-output-contract}.md`
- 회귀 source: `.codex-dist/skills/github-agentic-loop/tests/workflow-definition/` 및 `.codex-dist/skills/github-agentic-loop/tests/skill-quality/`
- PR #140 실제 관측: `https://github.com/codechaser-kr/codex-harness/pull/140` — merged, merge commit `cdab1a1`, status check 없음
