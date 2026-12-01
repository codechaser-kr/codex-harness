# Phase 4. Skill Engineering

> [!NOTE]
> 이 문서는 Repository Evolution Workshop의 학습·조사·개선 계획이다. 공식 설계나 정책을 정의하지 않는다.
> 검증된 개선만 사용자 결정과 별도 Issue·PR을 통해 main에 반영한다.

## Phase 목표

GitHub Agentic Loop가 제공하는 개별 Skill의 책임, 발견(discovery), 활성화(activation), 참조 지식, 실행 계약, 조합 방식과 평가 방법을 학습하고 현재 저장소에서 검증한다. 핵심은 기존 스킬이 **필요한 순간에 선택되고, 필요한 지식만 읽으며, 맡은 작업을 정확히 수행하고, 다음 실행 주체에게 신뢰할 수 있는 결과를 전달하는가**를 확인하는 것이다.

새로운 범용 skill runtime, registry, 중앙 orchestrator를 만드는 것이 목표가 아니다. 현재 Codex host와 선언형 Workflow Definition의 책임을 유지하고, 관측된 문제에 필요한 최소 개선을 선택한다.

## Phase 3에서 이어받는 기준

입력은 Phase 3 summary의 Day 7 본문뿐 아니라 2026-12-01 후속 검증·실제 Workflow 실행 및 2026-12-02 GitHub 재관측까지 포함한다. 아래는 그 보고서와 이번 계획 작성 시 학습 브랜치의 README 및 대표 Skill/test source를 읽은 결과이며, 각 Day 시작 시 최신 checkout에서 재확인한다.

- GitHub Agentic Loop는 workflow orchestration과 사용자 결정 및 executor 연결을 담당한다. Definition/adapter/evaluator의 결정론적 전이는 Skill의 자연어 판단으로 대체하지 않는다.
- 현재 README가 설명하는 배포 집합은 Harness 1개와 Workflow 계열 17개다. target-harness-code-editor는 배포 호환용이며 현재 파일 변경 executor는 workflow-code-editor다. 실제 inventory와 소비자는 Day 1에서 확인한다.
- feature-plan 등은 제안·산출물을 반환하고, pr-request는 검증된 PR 요청값을 반환한다. github-simple-executor와 workflow-code-editor가 각각 확정된 비파일/파일 변경을 담당한다.
- PR #140은 pr-creation을 pr-request로 변경해 이름과 책임 및 참조를 정렬했다. 이름 변경의 성공과 자동 discovery 정확도는 다른 증거다.
- Phase 3 후속 보고서의 #148→#149→PR #150 실제 실행은 feature-change/implementation 및 FI-34 보류 후 병합 확정의 성공 사례다. 모든 workflow와 host dispatch를 입증한 것은 아니다.
- 같은 실행에서 FI-3의 implementation_plan_usable source_reference 오류(commit-plan 계약 불일치) 및 FI-4 평가 시 implementation_work_unit_phase 누락이 발생해 fail-closed했고 정정 후 진행했다. Day 5에서 산출물·관측 provenance 전달 경계를 분석한다. 실제 producer 내부 원인과 반복성은 미확인이다.
- PR #150에서 원본 관계 기록 전이 누락 및 테스트 선행 fact/집계 runner 누락이 수정됐다고 보고됐다. 직접 검사 45/45, 집계 182개 중 176 pass·0 fail·6 skipped는 당시 결과다. 새 HEAD에서 재실행한 결과와 혼동하지 않는다.
- 12월 1일 독립 read-only Codex 세션 두 개에서는 기능제안 재개와 독립 commit 요청의 선택 경로가 관측됐다. 실제 tool 호출은 금지됐으므로 selection 표본일 뿐 tool activation이나 precision/recall benchmark가 아니다.
- #139, #148, #149는 12월 2일 03:09 KST 보고서 재조회에서 CLOSED/completed였다. 미결 결정으로 되돌리지 않는다.
- Phase 2의 동시 request_id 원자성 조사 보류, 추가 log 수집·보존 및 중앙 runtime/schema 제외를 유지한다. 별도 raw GitHub parser나 외부 host caller 구현을 선행 과제로 요구하지 않는다.

## 시작 전에 읽을 문서

1. docs/workshops/repository-evolution/README.md
2. docs/workshops/repository-evolution/roadmap.md
3. docs/workshops/repository-evolution/execution-guide.md
4. docs/reviews/repository-evolution/phase-03/summary.md (후속 검증 절 포함)
5. 이 문서

필요할 때 Phase 1·2 summary와 Phase 3 Day 보고서를 선별해서 읽는다. Phase 3 Day 1의 실제 결과 경로는 01-workflow-definition.md였으므로 과거 계획의 경로만 믿지 말고 실제 파일을 확인한다.

외부 학습 자료는 Agent Skills 공식 specification(https://agentskills.io/specification), 공식 문서(https://agentskills.io/) 및 Codex Skills 공식 문서(https://developers.openai.com/codex/skills)를 우선한다. 각 Day에서 접근 가능한 최신 문서를 읽고 조회일과 근거를 남긴다. Agent Skills 공통 규격, Codex host 고유 동작, 저장소 자체 계약을 구분하며 외부 권장 사항을 무조건 적용하지 않는다.

## 진행·검증·안전 원칙

- 현재 branch/HEAD, worktree, main 비교 기준, 설치 source와 active installed copy, host 버전과 세션 조건을 필요한 범위에서 기록한다. cached origin/main을 원격 최신 상태로 단정하지 않는다.
- 저장소 사실, 계약, 사용자 결정, 정적 검사, 실제 관측, synthetic fixture, 분석·미확인 가설을 구분한다.
- 최초 작업은 읽기 전용 조사다. 학습 결과 파일 작성 외 source·설정·설치본 변경은 별도 사용자 승인과 main 기준 변경 절차를 따른다.
- workflow 시작/재개, 실제 GitHub mutation, protected path 쓰기, live 사용자 프로젝트 실행, 스킬 설치/제거, 권한 확대는 별도 명시적 승인 없이는 하지 않는다.
- 자동 발견 실험에서 Skill 이름이나 파일 경로를 프롬프트에 알려주지 않는다. 명시적 호출 실험과 자연어 discovery 실험을 별도로 집계한다.
- Skill 선택, SKILL.md 로드, reference 읽기, tool 호출 및 실제 산출물 검증을 다른 관측 단계로 기록한다. 모델의 자기 보고만으로 실제 파일 읽기나 도구 실행을 입증하지 않는다.
- read-only probe에서 필요한 쓰기 tool을 실행할 수 없다는 사실은 Skill 결함이 아니다. 안전한 mock/disposable target으로 검증하거나 미검증으로 남긴다.
- 이전 Phase의 host discovery budget, legacy 설치 경로 및 sandbox 제약 관측을 현재 재현 사실로 단정하지 않는다. 환경 문제와 source 문제를 분리한다.
- 줄 수·토큰 수·스킬 개수 자체를 결함으로 판정하지 않는다. 정확도, 안전 계약 누락, 유지보수 비용, 실제 읽기 비용을 함께 비교한다.
- 새 실행/검증 세션이 필요한 경우 현행 lifecycle과 권한 계약을 따른다. workflow-code-editor의 명시적 10-session 검증 모드는 일반 discovery 실험의 기본 수단이 아니며 사용자 명시 요청 없이 실행하지 않는다.
- 기존 label-only routing, close-first, parent/group handoff, entry부터 재개, merge_deferred의 보류 의미, 결정/실행 분리는 유지한다. 정책 변경은 검증 후 별도 승인 대상이다.
- 조사 중 발견한 개선 후보를 즉시 공식 설계로 승격하지 않는다. 개선 필요성이 입증되지 않으면 유지한다.

## 결과 문서 위치

```text
docs/reviews/repository-evolution/phase-04/
├─ 01-skill-inventory-boundaries.md
├─ 02-discovery-activation-baseline.md
├─ 03-progressive-disclosure.md
├─ 04-resources-and-contract-ownership.md
├─ 05-skill-composition-handoff.md
├─ 06-description-optimization-evaluation.md
└─ summary.md
```

각 Day에는 학습 개념, 조사 기준선, 조사 방법, 근거 경로, 관측 결과와 한계, 강점, 개선 후보 분류, 다음 Day 입력을 기록한다. 실험표와 프롬프트는 해당 Day 보고서에 보존한다. 별도 대규모 로그 수집 계층을 도입하지 않는다.

---

# Day 1. Skill Inventory and Responsibility Boundaries

## 학습 목표

Agent Skills의 역할과 GitHub Agentic Loop의 Skill 설계 의도를 이해하고, 각 Skill의 책임·입출력·부수 효과·호출 경계를 분류한다.

## 학습 개념

- Agent Skill vs. agent vs. tool vs. workflow
- Skill Package, Cohesion, Single Responsibility, Contract
- Orchestrator, Observation Provider, Artifact Producer, Executor
- Compatibility Asset, External Dependency
- Metadata와 실제 실행 책임의 일치

## 조사 항목

- .codex-dist/skills/ 아래 실제 Skill 목록 및 SKILL.md frontmatter
- README.md, install.sh, uninstall.sh, 관련 설계 문서
- github-agentic-loop/SKILL.md와 definitions/*.json의 executor_reference
- github-state-summary, github-simple-executor, workflow-code-editor
- issue-creation, feature-proposal-triage, policy-plan, policy-review-next-triage, feature-plan, fix-analysis, fix-plan, branch-proposal, commit-plan, pr-proposal, pr-request, review-comment
- target-harness-code-editor 호환 자산과 harness 별도 패키지
- 외부 commit, review 관련 스킬/실행 도구 및 사용 가능 조건 (현재 설정·계약 기준)

## 수행 작업

1. Agent Skills specification의 필수 metadata와 패키지 구조를 학습한다.
2. 전체 배포 Skill의 name, description, 역할, 입력, 출력, 금지 행위, 부수 효과, 소비자, 설치 범위를 inventory로 작성한다.
3. orchestration / observation / artifact / execution / compatibility / independent Harness로 분류한다. 분류는 학습용이며 새 registry를 만들지 않는다.
4. Definition의 executor_reference와 실제 Skill 이름·경로·출력 계약을 대응시킨다.
5. README·설치/제거 목록·실제 source 간 불일치 여부를 확인한다.
6. pr-proposal→pr-request→실제 PR 생성의 책임 경계를 대표 사례로 설명한다.
7. 이름 때문에 부수 효과를 오해할 가능성, 책임 중복, 과도하게 넓거나 지나치게 좁은 범위를 근거로 검토한다. 호환 자산 제거를 전제하지 않는다.
8. Day 2~6에 사용할 대표 Skill과 혼동 사례를 선정한다.

## 결과물

docs/reviews/repository-evolution/phase-04/01-skill-inventory-boundaries.md

## 완료 조건

- 현재 전체 배포 Skill 및 외부 의존성의 역할이 구분된다.
- 이름·책임·입출력·부수 효과·호출자가 대응된다.
- Definition과 실제 Skill 연결을 설명할 수 있다.
- 유지할 책임과 확인할 가설이 분리된다.

---

# Day 2. Discovery and Activation Baseline

## 학습 목표

Codex가 사용자 요청에서 올바른 Skill을 발견·선택하는지 변경 전 baseline을 구축한다. discovery와 실행 성공을 구분한다.

## 학습 개념

- Discovery, Activation, Explicit Invocation
- Positive / Negative / Ambiguous Trigger
- Over-triggering, Under-triggering, Wrong-skill Selection
- Precision, Recall, Confusion Matrix
- Host Context Budget, Session Isolation, Installed-copy Drift

## 조사 항목

- 모든 주요 Skill의 description 및 실제 사용 범위
- github-agentic-loop의 workflow 시작·재개 예시와 독립 작업 제외 조건
- feature-plan / fix-plan / commit-plan / 외부 commit의 혼동 가능성
- pr-proposal / pr-request / github-simple-executor의 차이
- 이전 Phase 2의 legacy path 및 2% description budget 관측, Phase 3의 두 routing probe
- 현재 Codex 버전, 모델, reasoning 설정, sandbox, active skill inventory, source parity, 다른 후보 Skill

## 수행 작업

1. 실제 사용자 표현에서 positive 8개 이상, negative 8개 이상, 경계·모호 사례 6개 이상을 선정하고 실행 전에 기대 Skill 및 허용 가능한 대안/확인 질문을 정한다.
2. workflow 시작·재개·머지 후 진행, 단일 코드 수정, 단순 diff 리뷰, 독립 commit 메시지, 기능/결함 계획, PR 초안/검증 요청을 포함한다. 실제 이슈 번호나 민감한 입력 대신 synthetic 예시를 사용한다.
3. 가능한 경우 동일 조건의 독립 fresh session에서 각각 실행한다. 예를 들어 현재 CLI에서 지원되는 codex exec --ephemeral --sandbox read-only 옵션을 먼저 확인하고 사용한다. 설치 변경·GitHub 접근·실제 mutation은 금지한다.
4. 프롬프트에 정답 Skill 이름을 알려주지 않는다. 별도의 explicit invocation 대조군은 discovery 집계에 포함하지 않는다.
5. 선택 후보, 실제 로드 증거, reference 선택, 차단된 호출 및 중단 조건을 관측 가능한 범위로 기록한다.
6. 목표 Skill별 TP/FP/FN/TN을 집계하고 precision=TP/(TP+FP), recall=TP/(TP+FN)을 계산한다. 분모가 0이면 N/A로 기록한다. 여러 Skill이 합법적인 경우 expected set과 역할 순서에 맞게 채점한다.
7. 실제 관측 불가 및 환경 오류는 선택 실패로 섞지 않고 별도 수량으로 공개한다. 모호 사례는 적절한 확인 질문·안전 중단을 성공으로 평가할 수 있다.
8. 시간·비용 제약이 있으면 표본 일부만 실행하고 예정/실행/미실행 수를 기록한다. baseline 없는 정확도 향상 주장은 하지 않는다.

## 이전 Day 입력

docs/reviews/repository-evolution/phase-04/01-skill-inventory-boundaries.md

## 결과물

docs/reviews/repository-evolution/phase-04/02-discovery-activation-baseline.md

## 완료 조건

- 기대 선택과 평가 규칙이 실행 전에 정리된다.
- 자동 discovery, explicit activation, 실제 tool 실행이 구분된다.
- 실행 가능한 표본에 대한 baseline과 오활성/미활성 유형, 환경 한계가 기록된다.
- 실제 실험을 못 했다면 평가 설계만 완료했다고 표시한다.

---

# Day 3. Progressive Disclosure and Reference Activation

## 학습 목표

SKILL.md와 references가 실제 요청에 필요한 최소 지식을 제때 제공하는지 검토한다. 안전 정보를 지나치게 늦게 발견하거나 모든 계약을 과도하게 읽는 문제를 구분한다.

## 학습 개념

- Progressive Disclosure
- Metadata / Main Instructions / On-demand Resources
- Named-section Reference, Context Budget
- Essential Safety Invariant vs. Task-specific Detail
- Over-activation / Under-activation

## 조사 항목

- github-agentic-loop/SKILL.md의 기본 계약과 조건부 계약 매핑
- feature-plan, pr-request, review-comment 등 thin Skill의 named section
- artifact-output-contract.md, issue-body-structure-contract.md, issue-transition-execution-contract.md
- structured-execution-contract.md, user-decision-contract.md, command-execution-path-contract.md
- harness/SKILL.md와 reference-map.md는 다른 책임 구조의 비교 대상으로만 조사
- tests/skill-quality/reference-boundary-contract.test.mjs
- tests/skill-quality/skill-structure-contract.test.mjs

## 수행 작업

1. Day 2의 대표 요청 중 이슈 계획, PR 요청, 리뷰 대응, 재개, 파일 변경에서 필요한 최소 reference 집합과 반드시 필요한 안전 계약을 사전에 정의한다.
2. 요청별 첫 진입 문서 → 조건부 계약 → named section → 필요한 실행 도구 경로를 추적한다.
3. 현재 구조가 상위 Skill에 판단을 남기고 상세 규칙을 정본 reference로 위임하는 이유를 설명한다.
4. 로컬 정적 참조 검사와 실제 세션에서 읽힌 파일/섹션을 구분한다. 가능한 경우 Day 2와 같은 격리 조건에서 관측한다.
5. 실제 읽기 범위, 불필요 참조, 필요한 계약 누락을 기록한다. 파일 크기나 read line 수는 token 소비량과 동일시하지 않는다.
6. 기존 skill-quality 검사 명령을 확인하고, 안전할 때 현재 HEAD에서 실행하여 결과를 기록한다. regex assertion 통과는 실제 activation 증거가 아님을 명시한다.
7. 단순 문서 분할보다 잘못된 link, named section, 조건 문구, 책임 중복을 먼저 검토한다.
8. 안전 계약을 숨겨 context를 줄이는 변경은 개선으로 인정하지 않는다.

## 이전 Day 입력

Day 1~2 결과 문서.

## 결과물

docs/reviews/repository-evolution/phase-04/03-progressive-disclosure.md

## 완료 조건

- 요청별 필수/조건부 지식이 설명된다.
- 정적 참조와 실제 읽기 증거가 구분된다.
- 실제 누락·과다 로드와 미관측 가설이 구분된다.
- 변경하지 않을 경우와 개선할 경우의 효과·비용이 정리된다.

---

# Day 4. References, Scripts, Assets and Contract Ownership

## 학습 목표

Skill package의 각 리소스가 맡을 책임을 이해하고 자연어 지침, 정본 계약, 선언형 데이터, 결정론적 스크립트, 템플릿의 경계를 검토한다.

## 학습 개념

- Instructions vs. Reference vs. Executable Script vs. Asset
- Canonical Contract, Consumer, Derived Artifact
- Deterministic Validation vs. Semantic Judgment
- Dependency Direction, Contract Drift, Portability

## 조사 항목

- github-agentic-loop/references/, definitions/, scripts/, 실제 템플릿 자산 및 tests/
- artifact-output-contract.md의 Skill별 출력 규칙
- workflow-definition-contract.md, normalized-fact-adapter-contract.md, state-observation-contract.md
- 템플릿 및 issue-body/issue-transition 계약의 소유권
- 설치 source와 active installed copy의 상대 경로
- 외부 스킬 의존성 및 lazy initialization

## 수행 작업

1. 실제 리소스 경로를 확인하고 각 파일의 정본 책임, 주요 소비자, 활성화 조건을 표로 작성한다.
2. 어떤 판단을 모델이 해야 하고 어떤 제약을 기존 코드가 검사하는지 대표 사례로 설명한다.
3. 같은 규칙을 SKILL·reference·Definition·script·test가 각각 독립적으로 정의하는지 조사한다. 동일 불변 조건을 테스트가 검증하는 것은 정본 중복이 아님을 구분한다.
4. feature-plan의 실행 그룹, pr-request의 blocking_questions, issue transition의 관계 기록 규칙을 예로 계약이 산출물에 연결되는지 확인한다.
5. 설치된 Skill 사이 상대 경로의 실제 해석, 누락된 자산, 이름 변경 후 남은 소비자 참조를 확인한다.
6. 현재 코드 validator와 구조 검사가 가능한데 자연어만 반복하는 구간, 반대로 의미 판단을 불필요하게 코드화하려는 구간이 있는지 평가한다.
7. 필요한 경우 기존 검사로 회귀를 확인한다. scripts/assets 디렉터리 추가나 공통 schema/registry 도입을 목표로 삼지 않는다.
8. Phase 1의 문서 정본 원칙을 Skill package 내부에 적용해 근거 있는 최소 변경 후보만 정리한다.

## 이전 Day 입력

Day 1~3 결과 문서.

## 결과물

docs/reviews/repository-evolution/phase-04/04-resources-and-contract-ownership.md

## 완료 조건

- 리소스별 책임과 참조 방향이 명확하다.
- 정본 중복과 정상적인 검증·파생 관계가 구별된다.
- 존재하지 않는 경로 또는 누락 dependency가 실제 근거와 함께 확인된다.
- 유지/변경 후보의 영향 범위가 정리된다.

---

# Day 5. Skill Composition, Artifact Contracts and Handoff

## 학습 목표

하위 Skill의 결과가 orchestrator, observation producer, evaluator 및 executor로 전달되는 경계를 이해하고 정확한 산출물·provenance·사용자 결정 계약을 검토한다.

## 학습 개념

- Skill Composition and Handoff
- Input/Output Contract, Artifact Usability
- Provenance, Fact Assembly, Correlation
- Fail-closed and Blocking Questions
- Decision Ownership, Side-effect Boundary
- Explicit Tool Activation

## 조사 항목

- github-agentic-loop의 전용 Skill 연결 및 workflow composition
- feature-plan / fix-plan / commit-plan / pr-proposal / pr-request / review-comment의 입력·출력
- github-state-summary의 읽기 전용 관측
- github-simple-executor / workflow-code-editor의 structured request/result
- artifact-output-contract, normalized-fact-adapter-contract, state-observation-contract, structured-execution-contract
- Phase 3 후속 실행의 FI-3 source_reference 오류와 FI-4 phase fact 누락
- 최신 Definition 및 fixture/test에서 각 artifact와 fact의 소비 관계

## 수행 작업

1. 기능변경 계획→구현 계획→PR 초안→PR 요청→승인된 실행, 리뷰 결과→게시 초안→실행 중 두 가지 이상의 경로를 추적한다.
2. 입력 정본, 산출물 형식, blocking 조건, usability 판정 주체, 사용자 승인, fact provenance, 실행 결과 상관을 단계별로 대응시킨다.
3. producer가 반환한 artifact와 host가 조립한 observation을 구별하고, source_reference가 어떤 계약에서 요구되는지 확인한다.
4. FI-3의 implementation_plan_usable와 commit-plan 참조, FI-4의 implementation_work_unit_phase 누락을 현재 계약·fixture와 대조한다. 당시 실패 원인을 Skill description의 문제로 단정하지 않는다.
5. 정상 산출물, 누락 필드, 잘못된 source, 미확정 결정, baseline mismatch 등 synthetic 사례를 구성해 현재 계약의 예상 결과를 기록한다.
6. 안전한 fixture/읽기 전용 artifact 평가가 가능하면 실행하고 실제 도구 호출과 mock을 구분한다. 승인 전 GitHub 상태·파일 변경을 실행하지 않는다.
7. workflow-code-editor의 단일 경로 선택 및 시작 후 fallback 금지, Harness 일반 handoff를 유지한다. 검증 모드의 10-session 실행을 자동으로 요청하지 않는다.
8. Skill 책임, artifact 문구, host observation assembly, Definition 계약 중 실제 수정이 필요한 소유자를 판별한다. 실제 producer 문제의 반복성·내부 원인이 미확인이라면 가설로 남긴다.

## 이전 Day 입력

Day 1~4 결과 문서와 Phase 3 summary의 후속 실제 Workflow 실행 절.

## 결과물

docs/reviews/repository-evolution/phase-04/05-skill-composition-handoff.md

## 완료 조건

- 대표 Skill 조합의 산출물→fact→평가→실행 경계가 설명된다.
- 승인과 실제 부수 효과, producer와 consumer의 책임이 분리된다.
- FI-3/FI-4 사례에서 확인된 사실과 미확인 원인이 구분된다.
- 계약 불일치 또는 보완 후보가 재현 조건과 함께 정리된다.

---

# Day 6. Description Optimization and Comparative Evaluation

## 학습 목표

실제 발견·활성화 및 산출물 품질 근거를 바탕으로 Skill 개선안을 설계하고 동일 평가 조건에서 변경 전후를 비교하는 방법을 익힌다.

## 학습 개념

- What/When/When-not Description
- Discriminative Trigger, Near-miss Prompt
- Paired A/B Evaluation, Held-out Cases
- Precision/Recall Trade-off, Regression
- Output Quality, Safety Invariant, Cost
- Minimal Effective Change

## 조사 항목

- Day 2 baseline과 confusion 사례
- Day 3 reference activation 결과
- Day 4 책임·정본 분석, Day 5 artifact/handoff 결과
- Agent Skills specification 및 평가 관련 공식 문서의 현재 권장 사항
- 현행 skill-quality 검사 및 workflow fixture/관련 regression

## 수행 작업

1. 오활성/미활성 또는 산출물 실패가 관측된 Skill만 우선 선정한다. 관측 문제 없으면 현재 유지가 대조 결론이다.
2. 원인이 description, host budget, 설치 경로, 참조 조건, 입력 계약, 도구 제약 중 어디인지 증거를 분리한다.
3. 기존 name/description/SKILL/reference의 최소 수정안을 학습 보고서에 작성한다. 과도한 키워드 나열, 다른 Skill의 책임 흡수, 안전 지침 축소를 피한다.
4. Day 2 평가 사례 중 일부를 개선안 설계에 사용하고 별도의 held-out 표현을 마련한다. 동일 모델·host·권한·설치 상태·세션 조건에서 비교하도록 설계한다.
5. 실제 후보 적용은 사용자 승인 후 별도 disposable copy에서만 한다. active 설치본을 바꾸지 않는다. 승인 또는 환경이 없으면 비교 실험 계획과 미실행 상태를 기록한다.
6. 실행한 경우 동일 사례별 before/after TP/FP/FN/TN, precision/recall, 불필요 reference, 산출물 계약 준수, 안전 중단, 실제 호출 및 관측 가능 비용을 비교한다. 작은 표본은 통계적 일반화가 아님을 표시한다.
7. 기존 기능의 회귀 및 negative case 악화가 없는지 확인한다. 정확도 상승만으로 승인 경계 위반을 상쇄하지 않는다.
8. 개선 효과·회귀 위험·변경 비용·미변경 비용을 함께 제시하고 승인 여부는 사용자에게 남긴다.
9. 향후 Phase 9에서 반복 가능한 평가 dataset/측정 체계를 검토할 입력을 남기되 새 평가 플랫폼을 구현하지 않는다.

## 이전 Day 입력

Day 1~5 결과 문서.

## 결과물

docs/reviews/repository-evolution/phase-04/06-description-optimization-evaluation.md

## 완료 조건

- 관측 기반 개선 후보 또는 유지 결론이 있다.
- 비교 평가의 입력·기대값·조건·채점 기준이 기록된다.
- 실제 실행 결과와 미실행 실험 계획이 분리된다.
- 기존 안전 불변 조건과 workflow/skill 계약 회귀를 함께 고려한다.

---

# Day 7. Phase 4 Synthesis

## 학습 목표

Day 1~6을 통합해 GitHub Agentic Loop의 Skill 품질을 근거로 평가하고 승인 가능한 개선 후보와 Phase 5 입력을 정리한다.

## 수행 작업

1. 최신 checkout 및 설치·host 관측 기준선을 다시 기록한다. 이전 Day 결과의 시점과 현재 상태를 구분한다.
2. 전체 Skill inventory, 책임 경계, 참조 지식, 리소스 소유권, 조합 계약을 종합한다.
3. 자동 discovery / explicit activation / reference activation / tool execution / artifact correctness의 검증 수준을 각각 표시한다.
4. baseline과 비교 결과의 표본·조건·미관측 범위를 정리한다. 실행하지 않은 실험을 성공으로 표현하지 않는다.
5. FI-3/FI-4 등 실제 사례, 반복 확인된 문제, 환경 제약 및 수용된 한계를 구분한다.
6. 기존 구조의 강점과 root cause가 입증된 결함을 분리하고, 추가 계층이 필요한지 근거로 평가한다.
7. 개선 후보를 즉시 수정 / 정책 검토 / 기능 제안 / 보류로 분류한다. 변경 소유자, 영향, 회귀 검증, 미변경 비용, 재검토 조건을 기록한다.
8. 승인된 개선만 별도 main 기반 Issue·PR 흐름으로 제안하고 실제 반영 상태를 기록한다. 미승인 변경은 실행하지 않는다.
9. Phase 5 GitHub-native State and Control Plane으로 전달할 상태 관측, provenance, GitHub 정본 및 사용자 제어면 관련 질문을 정리한다. Phase 9의 평가 재현성 입력도 남긴다.

## 이전 Day 입력

docs/reviews/repository-evolution/phase-04/01-skill-inventory-boundaries.md부터 06-description-optimization-evaluation.md까지와 Phase 3 summary.

## 결과물

docs/reviews/repository-evolution/phase-04/summary.md

## 요약 문서 권장 구조

```markdown
# Phase 4 Skill Engineering Summary
## 문서 성격과 조사 기준선
## Skill Inventory와 책임 경계
## Discovery / Activation Baseline
## Progressive Disclosure 관측
## Resources와 정본 계약
## Skill Composition 및 Artifact/Handoff
## 변경 전후 평가 결과와 검증 범위
## 확인된 강점
## 재현된 활성 문제와 근본 원인
## 환경 제약·수용된 한계·미관측 가설
## 개선 후보와 변경 유형
### 즉시 수정
### 정책 검토
### 기능 제안
### 보류
## 사용자 결정과 공식 반영 상태
## Phase 5 선행 조건
## Phase 9 평가 입력
## 남은 질문과 근거 경로
```

## 완료 조건

- Skill의 역할·발견·활성화·참조·산출물·실행 연결을 설명할 수 있다.
- 변경 필요 여부를 실제 근거와 비용으로 판단한다.
- baseline 및 비교 평가가 실행 범위에 맞게 기록된다.
- 정적 검사, synthetic fixture, 실제 host 실행의 증명 범위가 구분된다.
- 다음 Phase의 선행 조건과 미결 질문이 명확하다.

---

# Codex CLI 실행 방법

Phase 시작 시 README와 roadmap도 읽고, 매 Day 아래 기본 프롬프트로 해당 문서와 이전 결과를 명시적으로 참조한다.

```text
현재 체크아웃된 저장소의 최신 상태를 기준으로 Repository Evolution Workshop
Phase 4 Skill Engineering의 Day [N]을 진행하세요.

먼저 다음 문서를 읽으세요.
1. docs/workshops/repository-evolution/README.md
2. docs/workshops/repository-evolution/roadmap.md
3. docs/workshops/repository-evolution/execution-guide.md
4. docs/workshops/repository-evolution/phases/phase-04-skill-engineering.md
5. docs/reviews/repository-evolution/phase-03/summary.md (후속 검증 포함)
6. Phase 4 이전 Day 결과 문서(있는 경우)

오늘 Day [N]의 학습 개념을 먼저 설명하고 공식 Agent Skills/Codex 문서와
현재 저장소의 실제 Skill 및 계약을 대조해 주세요.
Phase 3에서 확정한 workflow semantics와 Phase 2에서 보류한 범위를 유지하세요.

조사 순서와 필요한 실험을 제시한 뒤 읽기 전용 분석을 진행하세요.
Skill의 자동 discovery, 명시적 activation, reference 읽기, tool 호출,
산출물 검증을 구별하고 실제로 관측한 근거만 결과로 기록하세요.
실험 조건·기대값·성공 기준을 실행 전에 정하고 미실행은 미실행으로 남기세요.

학습 결과는 지정된 Day 결과 문서에 작성하세요.
실제 GitHub mutation, Workflow 시작/재개, 설치 변경, 보호 경로 쓰기,
공식 설계 및 코드 변경은 별도 사용자 승인 없이 수행하지 마세요.
개선 후보는 근거·선택지·비용·회귀 위험을 제시하고 사용자 결정을 기다리세요.
```

## 학습 브랜치 운영

학습 계획과 결과는 docs/repository-evolution-workshop에 유지한다. 공식 반영이 승인되면 main 기준 별도 브랜치와 PR에서 확정된 변경만 수행한다. main 반영 후 학습 브랜치를 최신 main 기준으로 갱신하고 학습 문서 보존 및 새 baseline을 확인한다. 학습 브랜치 자체를 main에 통째로 병합하지 않는다.
