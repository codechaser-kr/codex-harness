# Phase 4 Day 1 — Skill Inventory and Responsibility Boundaries

## 요약

이 보고서는 현재 checkout의 배포 Skill과 실행 경계를 읽기 전용으로 분류한 학습 기록이다. 새 registry나 공식 분류를 만들지 않는다. 현재 source의 기본 구조는 선언형 Workflow와 전용 Skill, 읽기 전용 관측, artifact 생산, 확정된 실행 요청, 실제 side effect를 분리한다. 이 경계는 SKILL.md 문구만이 아니라 Definition, adapter, 출력 계약, 설치 문서가 함께 뒷받침한다.

현재 source와 README/install/uninstall의 Skill 목록은 일치한다. 최초 기준선에서는 사용자 전역 설치본이 checkout source와 동기화되지 않아 pr-creation이 남고 pr-request가 없었으며, 18개 중 13개 설치 디렉터리 내용이 달랐다. 이후 사용자가 Skill을 재설치했다고 알려왔고, 2026-12-02 03:42 KST 후속 read-only 비교에서 18개 설치 디렉터리가 모두 checkout source와 일치하고 pr-request가 존재하는 것을 확인했다. 재설치는 사용자가 수행했으며 이번 조사에서는 설치·제거를 실행하지 않았다.

## 1. 학습 개념과 규격 층위

### 공통 Agent Skills 규격

조회일은 2026-12-02 (Asia/Seoul)이다.

- [Agent Skills specification](https://agentskills.io/specification): Skill은 최소 SKILL.md를 가진 디렉터리다. frontmatter의 name과 description은 필수다. name은 최대 64자, 소문자 영문자·숫자·하이픈만 허용하고, 상위 디렉터리명과 일치해야 한다. description은 최대 1024자이며 무엇을 하고 언제 쓸지 설명한다.
- [Agent Skills overview](https://agentskills.io/): Skill은 재사용할 절차 지식과 자원을 묶는 열린 형식이다. 발견(discovery), 활성화(activation), 실행(execution)의 점진 공개를 설명한다. 스크립트, 참조, 정적 자산은 선택 사항이다.
- 공통 규격은 metadata와 패키지 구조를 정의하지만, 모든 host의 discovery 경로, 도구 권한, 실제 side effect 실행 방식까지 정하지 않는다. description에 어떤 요청을 trigger로 삼을지는 Skill 저자와 host의 discovery 동작에 달려 있다.

### Codex host 동작

- 요청한 [Codex Skills 공식 문서](https://developers.openai.com/codex/skills)는 조회 시 [Build skills](https://learn.chatgpt.com/docs/build-skills)로 redirect됐다. 해당 공식 문서에 기술된 내용만 Codex host 계약으로 취급한다.
- Codex는 각 Skill의 name, description, path를 초기 목록에 넣고, 선택하면 SKILL.md 전체를 읽는다. Codex CLI와 IDE는 명시적 $skill 호출과 description 기반 암시적 활성화를 모두 지원한다.
- 초기 Skill 목록은 기본적으로 model context의 최대 2% 또는 context 크기를 모를 때 8,000자다. 다수의 Skill이 있으면 description을 줄이거나 일부를 목록에서 뺄 수 있다. 이는 가능한 host 동작이지, 이번 설치본의 pr-request 부재 원인이라는 관측은 아니다.
- 사용자 전역 경로는 $HOME/.agents/skills, 저장소 범위는 .agents/skills다. 현재 Codex 문서의 사용자 전역 경로와 이 저장소 install.sh의 기본 대상이 일치한다.
- Codex 문서는 reference 등의 보조 자료가 필요할 때 추가로 열리는 구조를 설명한다. 하지만 특정 Skill의 side effect가 안전한지는 host discovery만으로 보장되지 않는다. 그것은 저장소 계약과 실제 실행 도구가 담당한다.

### 저장소 자체 계약

- Skill은 전문 절차, 입력·출력 형식, 중단 조건과 실행 경계를 안내한다. Workflow 상태 전이는 github-agentic-loop의 definitions/*.json, adapter와 evaluator가 계산한다.
- Definition의 executor_reference는 필수인 비어 있지 않은 직접 실행 참조 문자열 또는 명시적 null이다. 이 값의 의미는 이름만으로 확정하지 않는다. github-agentic-loop/SKILL.md의 호출 표, adapter의 skill_output/sourceReference, artifact-output-contract.md 및 실행 계약을 대조해야 한다.
- 제안·계획·분류 Skill은 사용자 검토용 산출물을 반환한다. 이슈·PR·파일·커밋·리뷰 thread를 변경하는 실제 실행은 Workflow Engine이 사용자 결정을 반영해 확정한 요청과 별도 실행 주체의 책임이다.
- 이 분리는 spec이 강제하는 공식 분류가 아니라 이 checkout의 계약에서 관측한 설계다.

## 2. 조사 기준선

기준선은 2026-12-02 03:24:24 (Asia/Seoul)에 관측했다. UTC 도구 시각은 2026-12-01 18:24:24였다.

| 항목 | 관측값 |
| --- | --- |
| Branch | docs/repository-evolution-workshop |
| HEAD | 43d6b54431c7b6e2da9518462f14e2ad61679944 |
| HEAD commit date / subject | 2026-12-02 / docs: 페이즈 4 스킬 엔지니어링 학습 계획 추가 |
| Staged | 없음. git diff --cached --name-status 출력 비어 있음 |
| Unstaged / untracked | 없음. git diff --name-status 및 git status --porcelain 출력 비어 있음 |
| Local main | d8eb7351b98af687806392fa855b81d6be943458 |
| Cached origin/main | d8eb7351b98af687806392fa855b81d6be943458; local main과 동일 |
| main...HEAD | 0 26; checkout이 local main보다 26 commit 앞서 있음 |
| Upstream | origin/docs/repository-evolution-workshop, SHA 43d6b54431c7b6e2da9518462f14e2ad61679944 |
| Remote freshness | fetch하지 않았다. cached origin/main과 upstream을 원격의 현재 최신 상태로 간주하지 않는다. |

### 설치 source와 현재 사용자 전역 설치본

| 확인 항목 | 관측 |
| --- | --- |
| 설치 source | 저장소 내 .codex-dist/skills/ 아래 18개 배포 디렉터리 |
| install.sh의 source 선택 | 로컬 .codex-dist/skills/harness/SKILL.md가 있으면 checkout의 배포본을 사용하고, 없으면 원격 archive를 찾는 구조 |
| 기본 설치 대상 | $HOME/.agents/skills; harness 단독 설치와 workflow-engine 묶음 설치를 지원하고 기본 all은 양쪽을 함께 설치 |
| Codex 문서와의 경로 관계 | Codex 사용자 범위도 $HOME/.agents/skills로 설명됨 |
| 현재 사용자 전역 설치본 | /home/codechaser/.agents/skills |
| 최초 source/install 비교 (03:24 KST) | source 18개 중 설치된 동일 이름 디렉터리 17개: 4개는 tree 내용이 같고 13개는 다름. pr-request는 없음. 기존 pr-creation은 남아 있음. |
| 최초 session Skill 목록 (03:24 KST) | pr-creation은 표시됐고 pr-request는 표시되지 않았다. 당시 설치 경로 정적 확인과 session metadata 관측이 같은 차이를 가리켰다. |
| 설치본의 차이 원인 | 어느 source revision으로 설치됐는지 이번에 확인하지 않았다. |
| 수행하지 않은 작업 | install.sh / uninstall.sh 실행, Skill 설치·제거, source·Definition·settings 수정, Workflow/Harness 실행, GitHub 상태 조회·변경, 테스트 및 10-session 검증을 하지 않았다. |

### 사용자의 재설치 이후 후속 관측

2026-12-02 03:42:05 KST에 사용자 보고 후 설치 경로만 read-only로 다시 비교했다. `.codex-dist/skills/`의 18개 배포 디렉터리 모두 `/home/codechaser/.agents/skills/`의 같은 이름 디렉터리와 tree 내용이 일치했다. `pr-request/SKILL.md`가 있고 이전 이름 `pr-creation` 디렉터리는 없는 것을 확인했다. 이번 턴의 Skill catalog에도 `pr-request`가 표시된다. 이 후속 관측은 03:24 KST의 최초 기준선을 덮어쓰지 않으며, 설치 주체는 사용자다.

Codex CLI 버전은 codex --version으로 0.172.0을 확인했다. 해당 호출은 PATH alias를 만들 수 없다는 read-only filesystem 경고를 출력했다. 이 세션에서 노출되지 않은 정확한 model ID와 reasoning effort는 미확인이다. 시스템 context는 GPT-6 계열이라고만 식별한다. 실행 환경은 workspace-write sandbox이며 repository와 /tmp 외부 쓰기는 허용되지 않는 것으로 제공됐다. CODEX_HOME은 조사한 shell 환경에서 설정되지 않았고, install.sh 주석도 CODEX_HOME을 설치 루트로 사용하지 않는다고 설명한다. 현재 세션의 실제 모델 설정, reasoning 설정 및 model별 skill context 예산은 확인되지 않았다.

## 3. 조사 방법과 근거

- 읽은 선행 문서: docs/workshops/repository-evolution/README.md, roadmap.md, execution-guide.md, docs/reviews/repository-evolution/phase-03/summary.md 전체 및 후속 검증·실제 Workflow 절, docs/workshops/repository-evolution/phases/phase-04-skill-engineering.md.
- 배포 목록·frontmatter·역할: .codex-dist/skills/*/SKILL.md 전체 18개.
- 목록·설치 범위: README.md, install.sh, uninstall.sh, docs/github-workflow-engine.md.
- 호출·전이·출력 계약: github-agentic-loop/SKILL.md, definitions/*.json 전체 5개, references/workflow-definition-contract.md, artifact-output-contract.md, structured-execution-contract.md, state-observation-contract.md, target-runtime-bootstrap-contract.md, review-runtime-contract.md, claude-review-executor-contract.md, file-change-execution-contract.md.
- 소비 근거: implementation-state-adapter.mjs 및 각 Definition의 executor_reference, completion_predicate, user_decision_options.
- 외부 의존성: 현재 checkout의 .github-agentic-loop/settings.json, 사용자 전역 commit/awesome-code-review Skill, sendbird/cc plugin 설치 디렉터리와 현재 session의 연결 도구 목록.
- GitHub Issue/PR의 새로운 read-only 조회는 필요하지 않아 수행하지 않았다. PR #150과 Workflow 기록은 Phase 3 summary가 보고한 역사적 관측으로만 사용한다.
- Definition JSON의 executor_reference 목록은 파일을 정적으로 읽어 추출했다. 테스트 실행 또는 동작 검증 결과가 아니다.

### 근거 유형

| 표기 | 뜻 |
| --- | --- |
| 현재 source | 이번 checkout의 SKILL.md, Definition, adapter, script 또는 설치 source에서 직접 읽음 |
| 계약 | README, 설계 문서, 출력·실행 계약 또는 사용자가 제공한 AGENTS.md 지침에 적힌 규칙 |
| 사용자 결정 | 이전 Phase summary가 보고한 확정 결정. 이번에 새 결정을 만들지 않음 |
| 실제 실행 관측 | Phase 3 summary가 실행 로그/GitHub 관측 결과로 보고한 과거 Workflow |
| 정적 검사 | 파일·설치 디렉터리·session Skill metadata의 read-only 비교 |
| 분석 | 위 근거를 연결한 해석이며 독립 실행으로 확인되지 않음 |
| 미확인 | 이번 범위에서 관측할 수 없거나 live execution이 필요한 값 |

## 4. 전체 배포 Skill frontmatter inventory

아래 description은 .codex-dist/skills의 SKILL.md frontmatter 값이다. scope는 install.sh 인자 기준이다. harness는 harness 또는 all, 나머지는 workflow-engine 또는 all에 포함된다.

| name | description | 파일 경로 | 설치 범위 |
| --- | --- | --- | --- |
| branch-proposal | Workflow Engine 구현 흐름에서 기준 이슈와 구현 계획을 읽어 작업 시작 전 브랜치 이름 후보를 제안합니다. | .codex-dist/skills/branch-proposal/SKILL.md | workflow-engine / all |
| commit-plan | Workflow Engine 구현 흐름에서 작업 브랜치 전환이 완료된 후, 확정된 브랜치/PR 단위를 의미적 커밋 단위로 나누고 각 단위의 작업 범위, 수정 대상, 검증 기준과 구현 순서를 제안합니다. | .codex-dist/skills/commit-plan/SKILL.md | workflow-engine / all |
| feature-plan | 기능변경 이슈를 기준으로 브랜치/PR 단위별 작업 내용, 수정 대상, 선행 조건, 검증 기준과 병렬 실행 그룹 초안을 작성합니다. 기능변경 이슈의 변경 계획 수립 요청에서 사용합니다. | .codex-dist/skills/feature-plan/SKILL.md | workflow-engine / all |
| feature-proposal-triage | 기능제안 이슈를 기준으로 진행하지 않음, 정책 검토 필요, 기능 변경 필요 중 어떤 진행 방향이 적절한지 후보와 판단 근거를 제시합니다. | .codex-dist/skills/feature-proposal-triage/SKILL.md | workflow-engine / all |
| fix-analysis | 기능결함 이슈의 현상과 확인 위치를 기준으로 근거를 조사하고, 원인 후보, 영향 범위, 잠정 해결 방향을 제시합니다. Workflow Engine 기능결함 흐름의 원인 조사 작업에서 사용합니다. | .codex-dist/skills/fix-analysis/SKILL.md | workflow-engine / all |
| fix-plan | 기능결함 이슈와 확정된 원인 조사 결과를 기준으로 브랜치/PR 단위별 작업 내용, 선행 조건, 검증 기준과 병렬 실행 그룹 초안을 작성합니다. 기능결함 이슈의 해결 계획 수립 요청에서 사용합니다. | .codex-dist/skills/fix-plan/SKILL.md | workflow-engine / all |
| github-agentic-loop | GitHub 이슈와 PR의 관측 상태를 선언형 워크플로 정의에 적용해 현재 작업이나 다음 작업을 계산하고, 사용자 결정과 확정 실행을 조율합니다. 사용자가 워크플로우 흐름으로 진행, 계속 진행, 다음 피드백, 머지했습니다처럼 기존 이슈·PR 흐름의 시작이나 재개를 요청할 때 사용합니다. 단일 코드 수정, 단순 리뷰, 커밋 메시지 작성은 각각 독립 작업 흐름으로 처리합니다. | .codex-dist/skills/github-agentic-loop/SKILL.md | workflow-engine / all |
| github-simple-executor | 완전하고 변경 불가능한 구조화 실행 요청의 단일 비파일 단순 상태 변경을 검증 후 수행하고 일반 구조화 실행 결과 계약으로 반환합니다. | .codex-dist/skills/github-simple-executor/SKILL.md | workflow-engine / all |
| github-state-summary | GitHub와 로컬의 지정된 상태를 읽기 전용으로 수집해 출처와 관측 사실을 반환합니다. 현재 작업, 사용자 결정, 상태 전이, 변경은 확정하지 않습니다. | .codex-dist/skills/github-state-summary/SKILL.md | workflow-engine / all |
| harness | 현재 저장소에 맞는 실행 하네스 팀을 설계, 생성, 정렬, 검증할 때 사용하는 메타 스킬입니다. 저장소 재독해를 바탕으로 team-spec, 로컬 agents/skills, 오케스트레이션, QA/운영 감사, 재진입 기준과 사용자 판단 자료를 함께 다루는 요청에서 트리거합니다. 예: 하네스 구성, 역할 팀 설계, 실행 흐름 재정렬, 운영 기준 보강, 타겟 하네스 구조 감사와 사용자 결정 준비. 단일 파일 수정이나 좁은 버그 픽스처럼 하네스 구조 변경이 필요 없는 요청에는 기본적으로 사용하지 않습니다. | .codex-dist/skills/harness/SKILL.md | harness / all |
| issue-creation | 기능제안, 정책검토, 기능변경, 기능결함 GitHub 이슈 초안을 템플릿과 Workflow Engine 규칙에 맞게 제안합니다. | .codex-dist/skills/issue-creation/SKILL.md | workflow-engine / all |
| policy-plan | 정책검토 이슈를 기준으로 변경하거나 적용할 정책을 어떻게 설계할지 정리하고, 설계 문서 반영 대상과 기능변경 전환 범위를 포함한 정책 설계 계획을 작성합니다. | .codex-dist/skills/policy-plan/SKILL.md | workflow-engine / all |
| policy-review-next-triage | 정책검토의 설계 문서 반영이 끝난 뒤 기존 기능변경 이슈에 반영할지 새 기능변경 이슈를 생성할지 결정할 수 있도록 후보와 판단 근거를 제시합니다. 정책검토 흐름의 기능변경 전환 방향 결정 작업에서 사용합니다. | .codex-dist/skills/policy-review-next-triage/SKILL.md | workflow-engine / all |
| pr-proposal | Workflow Engine 구현 흐름에서 기준 이슈, 변경 요약, 검증 결과를 읽어 PR 제목과 본문 초안을 제안합니다. | .codex-dist/skills/pr-proposal/SKILL.md | workflow-engine / all |
| pr-request | PR 생성에 필요한 제목, 본문, base branch, 원격 head branch, 연관 이슈를 검증하고 요청값을 반환합니다. | .codex-dist/skills/pr-request/SKILL.md | workflow-engine / all |
| review-comment | PR Review Template 출력을 GitHub PR review thread 게시 초안으로 변환하고 중복 게시 위험과 위치 매핑 보류 대상을 점검합니다. | .codex-dist/skills/review-comment/SKILL.md | workflow-engine / all |
| target-harness-code-editor | Workflow Engine이 검증한 대상 local run-harness 라우팅과 불변 코드 수정 요청을 일반 모드에서 실행하고, 명시적 검증 모드에서는 사용자가 판단하는 코드 수정 호출 재현성을 격리 진단합니다. | .codex-dist/skills/target-harness-code-editor/SKILL.md | workflow-engine / all |
| workflow-code-editor | Workflow Engine이 확정한 파일 변경 요청을 실행할 때 Harness 사용 가능 여부를 먼저 판정하고, 사용 가능하면 일반 Harness 진입점으로 위임하며 그렇지 않으면 현재 Codex 세션의 일반 코드 변경 경로로 실행합니다. | .codex-dist/skills/workflow-code-editor/SKILL.md | workflow-engine / all |

frontmatter에는 공통 규격의 필수 name과 description이 들어 있다. 정적 inventory에서 배포 디렉터리명과 name 값이 일치했다. 이 작업은 skills-ref validate 같은 validator를 실행하지 않았다.

## 5. 책임·입출력·부수 효과·caller inventory

분류는 학습용 primary category다. 실제 Skill은 둘 이상의 역할과 맞닿을 수 있다. caller는 Definition의 문자열, Skill의 호출 표 또는 계약상의 연결 근거를 뜻하며, 해당 Skill이 이번 세션에서 실제 실행됐다는 의미가 아니다.

| Skill / 분류 | trigger와 입력 → 출력 | 부수 효과와 금지 경계 | caller 또는 소비자 근거 |
| --- | --- | --- | --- |
| github-agentic-loop / orchestration | 기존 Issue/PR 흐름 시작·재개 의도와 GitHub·로컬·사용자 관측 → Definition 기준 현재 task, 사용자 결정 질문, 구조화 실행 요청, 완료/handoff. | 상태 전이 자체는 Definition/evaluator가 정한다. Workflow 로그 기록, 필요한 타겟 설정의 지연 초기화, 실행 요청 조율은 수행할 수 있다. 사용자 선택을 추론하거나 확정 범위를 넘기지 않는다. 직접 변경이 아닌 한 실제 side effect는 선택한 실행 주체만 수행한다. | 사용자의 workflow 진입점. definitions/*.json, adapters/evaluator와 계약을 읽고 전용 Skill 결과를 검증한다. |
| github-state-summary / observation | 특정 Issue/PR 및 로컬 상태 대상 → 출처·관측 시각이 붙은 read-only 상태 요약. | GitHub·파일·로그 상태를 변경하지 않고 현재 작업이나 전이를 결정하지 않는다. | github-agentic-loop가 호출한다. state-observation-contract.md 및 composition provider 계약에 연결. Definitions FI-24, FI-33. |
| github-simple-executor / execution | 변경 불가능한 구조화 요청 한 건과 대상·baseline·전제/사후조건·권한·도구·경로 → 실제 실행 식별자와 변경·검증·결과 receipt. | 결정론 경로가 없을 때 단일 비파일 상태 변경만 한다. 파일·브랜치·커밋 변경이나 요청값 재해석·범위 확장은 하지 않는다. | Definitions의 단순 상태 변경 task 다수. structured-execution-contract.md가 결정론 경로 우선, 이 executor는 결정론 경로가 없을 때만 허용. |
| workflow-code-editor / execution | 확정된 파일 변경 요청, baseline, 대상 파일, 사후조건·검증 기준 → 선택한 단일 경로의 file change와 공통 구조화 결과. | 실행 전에 Harness 일반 경로 또는 현재 세션의 일반 코드 변경 경로 하나를 고른다. 시작 후 fallback하지 않는다. commit, push, PR 생성, review thread 변경은 금지. | 현재 Definitions FI-5, FI-26. file-change-execution-contract.md와 structured-execution-contract.md. |
| target-harness-code-editor / compatibility | 과거 Target Harness route가 이미 검증된 불변 파일 변경 요청 → 선택된 target local run-harness 실행 결과. | 일반 모드는 별도 편집 session 1개를 사용한다. 10개 격리 workspace/session 검증은 사용자가 현재 요청에서 명시할 때만 시도한다. route를 새로 선택하거나 다른 편집 경로로 fallback하지 않는다. | 현재 Definition의 executor_reference에는 없음. README와 execution contract가 과거 배포 호환 자산으로 부르고, workflow-code-editor를 현재 파일 executor로 지정한다. |
| harness / independent Harness | 타겟 저장소에 맞는 팀 설계·생성·감사 요청과 저장소 근거 → team-spec, 에이전트 정의, 역할 Skill, 오케스트레이션, QA/운영·재진입 문서. | 타겟 저장소의 하네스 자산을 생성·수정할 수 있다. 사용자 확정이 필요한 설계 반영은 승인 없이 확정하지 않는다. 일반 Workflow의 PR/Issue executor는 아니다. | 사용자의 직접 harness 구성 요청. README의 독립 설치 범위 및 harness/SKILL.md. github-agentic-loop Definitions는 호출하지 않는다. |
| issue-creation / artifact production | 이슈 유형 요청, 작업·근거·완료기준, 템플릿과 라벨 → 유형·제목·라벨·본문 초안·보류 질문. | 이슈나 라벨을 만들거나 기존 이슈를 갱신하지 않는다. 유형과 내용은 후보로만 반환한다. | Definitions FP-1, PR-1, FC-1, FF-1. 출력은 artifact-output-contract.md를 통과한 뒤 Workflow Engine이 사용. |
| feature-proposal-triage / artifact production | 기능제안 Issue와 근거 → 진행하지 않음/정책검토/기능변경 후보 및 이유·질문. | 결정이나 후속 Issue를 만들지 않는다. | Definition FP-3, github-agentic-loop 전용 Skill 표. |
| policy-plan / artifact production | 정책검토 Issue, 관련 정책/설계 문서 → 정책 설계 선택지, 추천안, 문서 반영·후속 기능변경 범위. | 정책을 확정하거나 문서를 수정하지 않는다. | Definition PR-3, policy output contract. |
| policy-review-next-triage / artifact production | 설계 반영 완료 상태와 기존 open 기능변경 Issue → 기존 Issue 반영 또는 새 Issue 작성 후보. | 새 Issue를 생성·수정하거나 대상 관계를 확정하지 않는다. | Definition PR-7, 전환 출력 계약. |
| feature-plan / artifact production | 기능변경 Issue·완료기준·정책·코드·이미 merge된 PR → 브랜치/PR 작업단위, 선행조건, 검증기준, 실행 그룹 초안. | 계획·그룹을 확정하지 않고 Issue·브랜치·파일을 변경하지 않는다. | Definition FC-3, artifact-output-contract.md. |
| fix-analysis / artifact production | 결함 증상, 재현·확인 위치, 관측 근거 → 원인 후보·영향·잠정 방향·보류 질문. | 원인을 확정하거나 파일을 고치지 않는다. | Definition FF-3. |
| fix-plan / artifact production | 기능결함 Issue와 확정된 원인 조사 결과 → 브랜치/PR 단위 계획과 실행 그룹 초안. | 원인이나 계획을 바꾸지 않고 파일·Issue 상태도 변경하지 않는다. | Definition FF-4. |
| branch-proposal / artifact production | 기준 Issue, 구현 단위, 계획·저장소 브랜치 관례 → branch name 후보와 추천 근거. | 선택·생성·전환·삭제를 하지 않는다. | Definition FI-1. |
| commit-plan / artifact production | 확정된 branch/PR 단위, 현재 코드·계획·검증 규칙 → 의미 단위 commit plan과 순서. | 계획을 확정하거나 파일·branch·commit을 변경하지 않는다. | Definition FI-3, artifact-output-contract.md. |
| pr-proposal / artifact production | 기준 Issue·구현 단위·branch·변경 요약·검증 결과·PR template → PR 제목 후보와 본문 초안. | 제목·본문이나 생성 여부를 확정하지 않고 PR/GitHub 상태를 변경하지 않는다. | Definition FI-10. 생성 입력 초안은 사용자 확인과 artifact-output-contract.md 판정으로 이어진다. |
| pr-request / artifact production | 제목·본문·base/head branch·관련 Issue → 검증된 title/body/base_branch/head_branch 및 blocking_questions. 원격 head branch 존재도 확인한다. | PR을 만들거나 수정하지 않는다. 입력을 재구성하거나 생성 여부를 확정하지 않는다. | Definition FI-12. artifact-output-contract.md는 필드 완성, branch 존재, 제목·본문 규칙, 빈 blocking_questions를 요구한다. |
| review-comment / artifact production | 정규화된 PR Review Template, 기존 thread와 diff 위치 근거 → inline_review_threads 초안과 questions. | thread를 게시하거나 해결하지 않는다. 위치·중복 판단이 보류되면 게시를 막는다. | Definition FI-19, review-runtime-contract.md, artifact-output-contract.md. |

## 6. 분류 요약

이 분류는 Day 1 학습용이며 새 registry나 지원 정책이 아니다.

| 범주 | 현재 source Skill | 근거와 경계 |
| --- | --- | --- |
| orchestration | github-agentic-loop | 관측을 Definition에 넣어 현재 task를 계산하고 사용자 결정과 실행 요청을 조율한다. |
| observation | github-state-summary | 출처 있는 read-only GitHub/로컬 상태만 반환한다. |
| artifact production | issue-creation, feature-proposal-triage, policy-plan, policy-review-next-triage, feature-plan, fix-analysis, fix-plan, branch-proposal, commit-plan, pr-proposal, pr-request, review-comment | 후보·분석·초안·검증된 요청값을 생산하고 실제 상태 변경을 맡지 않는다. |
| execution | github-simple-executor, workflow-code-editor | 각자 단일 비파일 상태 변경 또는 파일 변경을 담당하며 공통 결과 계약으로 보고한다. |
| compatibility | target-harness-code-editor | 기존 Target Harness 고정 라우팅 자산이다. 현재 구현 Definition의 실행 참조는 없다. |
| independent Harness | harness | 프로젝트별 로컬 실행 하네스를 설계·생성·정렬·검증하는 별도 패키지다. |

## 7. Definition executor_reference와 실제 Skill 연결

현재 다섯 Definition의 executor_reference를 정적으로 대조했다. 아래 표의 식별자는 Definition의 task_action_id다. 문자열이 존재한다는 사실만으로 actual tool invocation이나 side effect를 입증하지 않는다.

| Definition | executor_reference 연결 |
| --- | --- |
| feature-proposal | FP-1 issue-creation; FP-2/4/5/6/7/9 github-simple-executor; FP-3 feature-proposal-triage |
| policy-review | PR-1 issue-creation; PR-2/4/6/8/9/10/11 github-simple-executor; PR-3 policy-plan; PR-7 policy-review-next-triage |
| feature-change | FC-1 issue-creation; FC-2/4/6 github-simple-executor; FC-3 feature-plan |
| feature-fix | FF-1 issue-creation; FF-2/5/7/9 github-simple-executor; FF-3 fix-analysis; FF-4 fix-plan |
| implementation | FI-1 branch-proposal; FI-3 commit-plan; FI-4/30 github-simple-executor; FI-5/26 workflow-code-editor; FI-6/27 commit; FI-10 pr-proposal; FI-12 pr-request; FI-15 claude/code-review; FI-16 claude/awesome-code-review; FI-17 codex/awesome-code-review; FI-19 review-comment; FI-24/33 github-state-summary |

연결 근거와 주의점:

1. github-agentic-loop/SKILL.md가 artifact 종류별 전용 Skill을 표로 지정하고, 결과를 artifact-output-contract.md로 판정해 다음 observation에 넣도록 한다.
2. issue-creation부터 review-comment까지 각 Skill은 제어를 github-agentic-loop에 반환한다고 명시한다. 이 연결은 source의 호출 의도와 소비 경계를 증명하지만 actual host dispatch 여부는 별도다.
3. implementation-state-adapter.mjs는 implementation_commit_message_proposal_usable을 sourceKind skill_output, sourceReference commit으로 연결한다. implementation_commit_created는 local_state, 사용자 확정은 user_input이다. 그러므로 FI-6/FI-27의 commit은 외부 message proposal Skill 참조이며 git commit side effect 자체라는 증거가 아니다.
4. 같은 adapter에서 pull_request_draft_usable은 skill_output/pr-proposal, pull_request_creation_requested는 user_input, pull_request_created는 github_state다. 따라서 pr-proposal/pr-request는 생성 준비 산출물이고, 생성 후 사실은 GitHub 상태로 관측한다.
5. github-state-summary는 관측 provider로 사용되며 evaluator는 workflow fact를 계산한다. github-simple-executor와 workflow-code-editor는 각각 별도 실행 결과를 반환한다.
6. target-harness-code-editor와 harness는 현재 Definition 참조가 없다. harness는 독립 사용자 진입점이고 target-harness-code-editor는 호환 설치 자산이다.
7. Definition contract의 executor_reference는 비어 있지 않은 직접 실행 참조 문자열 또는 null로 정의된다. 실제 Skill 경로, effect 및 결과 조건은 현재 Skill·adapter·contract를 함께 확인했다. 이름만으로 실행 책임을 만들지 않았다.

## 8. 대표 흐름: pr-proposal → pr-request → PR 생성

| 단계 | 입력과 산출 | 결정·부수 효과 경계 | 근거 |
| --- | --- | --- | --- |
| PR 초안 | 기준 Issue, 승인된 구현 단위, branch, 변경 요약, 검증 결과, PR template를 받아 제목 후보·본문 초안·보류 질문을 만든다. | pr-proposal은 후보를 내며 PR을 생성·갱신하지 않는다. Definition FI-10은 PR 초안 사용 가능 여부와 사용자 결정(초안 확정 및 생성 요청 / 수정)을 요구한다. | pr-proposal/SKILL.md, Definition implementation.json FI-10, artifact-output-contract.md |
| 생성 입력 검증 | 사용자/Workflow Engine이 확정한 제목·본문·base branch·원격 head branch·연관 Issue를 입력받아 branch 존재, 제목·본문·Refs 연결을 확인하고 값과 blocking_questions를 반환한다. | pr-request는 생성하지 않는다. 누락·충돌·규칙 위반 또는 blocking 질문이 있으면 중단한다. | pr-request/SKILL.md, artifact-output-contract.md |
| 실제 PR 생성 | 확정된 불변 구조화 요청이 실제 GitHub 상태 변경 실행 경로에 전달되고, 이후 pull_request_created를 GitHub 상태에서 재관측한다. | 요청 확정, 실행 권한·경로 판정, 실제 create tool 실행과 사후조건 확인은 orchestrator/선택된 외부 실행 주체의 역할이다. 현재 session 도구 목록에는 github_create_pull_request가 노출되지만 repository Definition은 이 tool 이름을 FI-12에 직접 지정하지 않는다. 인증·대상 repo 접근은 이 turn에서 확인하지 않았다. | github-agentic-loop/SKILL.md의 자동 실행, structured-execution-contract.md, Definition FI-12/FI-13, 현재 session tool inventory |

Source의 일반 실행 계약은 결정론적 경로를 우선하고, 해당 경로가 없으면 단일 비파일 변경을 github-simple-executor에 맡긴다. 따라서 GitHub PR create tool이 존재한다는 관측과 저장소가 FI-12의 구체적 tool binding을 선언한다는 주장은 구분한다. PR #150 생성이 포함된 실제 Workflow 성공 사례는 Phase 3 summary가 보고하지만, 해당 사례에서 사용된 정확한 tool path는 summary가 입증하지 않는다.

## 9. 외부 commit 및 review Skill/tool

### commit

- 현재 checkout의 .github-agentic-loop/settings.json에는 dependencies.commit.available=true, checkedAt=2026-07-11, evidence=Global commit skill is installed가 기록돼 있다.
- /home/codechaser/.agents/skills/commit/SKILL.md가 현재 설치돼 있고 현재 session Skill 목록에도 commit이 포함됐다.
- 설치된 commit Skill의 실제 책임은 git status/diff/log를 읽어 Conventional Commits 메시지 후보 2–3개와 추천안을 만드는 것이다. Definition adapter는 이를 skill_output으로 연결한다. Skill 자체는 실제 git commit을 만들지 않는다.
- 커밋 메시지 확정은 사용자 결정이다. 실제 commit 생성 완료는 implementation_commit_created local_state fact로 별도 관측한다. git commit 가능 여부/권한/명령 실행 주체는 이 설정의 available=true만으로 확인되지 않는다.

### Review

현재 checkout settings는 defaultMode=claude/code-review 및 다음 세 mode의 available=true를 기록한다. 각각 checkedAt은 2026-07-11이다.

| 설정 mode | source가 지정한 실행 주체 | 현재 설치·도구 관측 | 조건·한계 |
| --- | --- | --- | --- |
| claude/code-review | sendbird/cc plugin의 $cc:review --wait --base <PR base> --scope branch | /home/codechaser/.codex/plugins/cache/sendbird/cc/1.5.0 존재, review Skill 포함. 현재 session Skill 목록에 cc:review 있음. | 계약상 Claude CLI 인증과 plugin/hook setup이 필요하다. live auth 및 $cc:setup은 실행하지 않았다. |
| claude/awesome-code-review | sendbird/cc plugin의 $cc:adversarial-review --wait --base <PR base> --scope branch | 같은 plugin 설치, adversarial-review Skill과 session Skill 표시가 확인됨. | 기본 review 경로가 아니다. 사용자/Workflow가 해당 mode를 선택하고 인증·setup 조건이 확인돼야 한다. |
| codex/awesome-code-review | 사용자 전역 awesome-code-review Skill | /home/codechaser/.agents/skills/awesome-code-review/SKILL.md가 존재하고 session Skill 목록에도 있음. | 저장소가 관리·설치하는 Skill이 아니다. 현재 repo-bootstrap 경로를 README가 안내한다. |

저장된 defaultMode는 다음 PR의 실제 review executor 자동 선택값이 아니다. 설계 문서는 defaultMode를 사용자 선택의 기본 후보로만 쓰고, PR마다 실행 mode를 사용자에게 확인하도록 한다. 선택된 mode의 dependency가 없으면 Workflow를 중단하고 다른 mode로 자동 fallback하지 않는다.

실제 리뷰 생성기와 게시 준비도 분리돼 있다. 선택된 review executor가 PR Review Template에 맞는 리뷰 결과를 생성하고, Workflow Engine이 이를 정규화한다. review-comment는 중복·diff 위치를 검토해 review thread 초안을 반환한다. 모든 게시 위치와 보류 질문이 해결된 뒤에야 실제 thread mutation을 구조화 요청으로 실행한다. 이 checkout의 AGENTS.md는 PR review comment를 한국어로 쓰고, 실행 가능한 결함을 우선하도록 요구한다.

현재 tool inventory에는 GitHub PR 생성 및 review 관련 connector tool이 노출돼 있다. 이는 host가 이 세션에 도구를 제공한다는 사실만 뜻한다. GitHub repository authorization, provider 인증, 선택 mode의 실제 실행 성공은 관측하지 않았다. 이 turn에서는 tool을 호출하지 않았다.

## 10. README·설치 목록·설계 문서 비교

| 비교 | 확인 결과 | 해석 |
| --- | --- | --- |
| README Skill 목록 ↔ .codex-dist/skills | 18개가 일치: harness 1개와 Workflow Engine 17개 | 현재 배포 목록의 누락·추가 없음 |
| install.sh ↔ source | harness 전용, workflow-engine 전용, all 대상을 정의. workflow-engine 목록은 17개이고 source와 일치 | harness 분리 설치는 의도된 배포 범위 |
| uninstall.sh ↔ install names | 설치 이름과 일치하며 github-workflow-engine/pr-creation legacy 이름도 backup 이동 대상으로 다룸 | 레거시 자산을 영구 삭제하지 않는 호환 처리 |
| README ↔ 설치 대상 | source .codex-dist/skills, target $HOME/.agents/skills 설명 | 현재 Codex 공식 사용자 Skill 경로와 일치 |
| docs/github-workflow-engine.md ↔ current Skill | 설계 문서의 역할 표는 PR Creation이라는 역할명으로 설명하지만 디렉터리 구조와 현재 Definition은 pr-request를 사용 | 역할 설명의 일반 이름과 배포 식별자의 표현 차이다. 실행 경로가 서로 다르다고 단정할 근거는 없음 |
| target-harness-code-editor ↔ workflow-code-editor | README/Skill은 target 버전을 호환 자산, workflow 버전을 현재 Definition 파일 executor로 구분. Definitions에는 workflow-code-editor만 연결됨 | 두 Skill을 동일 executor로 합치거나 legacy 제거를 제안하지 않는다. |
| 최초 user install ↔ checkout (03:24 KST) / 재설치 후 (03:42 KST) | 최초에는 pr-creation이 설치돼 있고 pr-request가 빠졌으며 13개 tree가 달랐다. 재설치 후에는 18개 tree가 모두 일치한다. | 최초 차이는 저장소 배포 목록 결함이 아닌 사용자 설치본 drift였다. 재설치 후 차이는 해소됐다. 최초 설치 provenance와 drift 원인은 미확인이다. |

## 11. 현재 구조의 강점

1. Definition/evaluator가 workflow 전이를 계산하고, 전용 Skill이 domain별 산출물을 만든다. 이슈 초안, triage, 계획, PR draft, PR request, review thread draft가 각각 좁은 output contract를 가진다.
2. 읽기 전용 상태 관측, artifact 생산, 단순 비파일 mutation, 파일 편집이 다른 Skill/계약으로 나뉘어 있다. 외부 side effect가 후보 문장이나 artifact 초안에 의해 자동 발생하지 않는다.
3. 사용자 결정, 실행 요청값, completion fact가 분리된다. PR 생성과 커밋 메시지 결정은 사용자가 확정하고, 생성/커밋 완료는 후속 상태 관측으로 확인한다.
4. Skill이 artifact-output-contract.md의 특정 named section만 읽고 세부 정본은 references에 둔다. discovery metadata와 조건부 계약의 progressive disclosure가 연결돼 있다.
5. workflow-code-editor가 Harness 일반 경로와 같은 session의 일반 편집 경로 중 하나를 사전 선택하고 동일한 결과 계약을 쓴다. target-harness-code-editor는 그와 별개의 호환 경로다.
6. 외부 commit, awesome-code-review, sendbird/cc 의존성은 설치 대상과 설정 절차에서 분리되어 있다. 설정값 부재를 임의 기본값으로 채우지 않고 필요한 시점에 초기화하며, 선택된 의존성 실패 시 자동 fallback을 금지한다.
7. PR #150의 실제 실행과 이후 수정된 source/test 결함 기록은 특정 통합 경로가 실제 운영에서 완료된 증거를 추가한다. 이는 모든 Workflow와 host 연결을 검증한 증거는 아니다.

## 12. 확인된 불일치와 실행 가능한 영향

### 최초 기준선에서 확인된 설치본 drift (후속 해소 확인)

최초 기준선에서는 source의 pr-request 대신 사용자 설치본과 session Skill metadata가 이전 이름 pr-creation을 가리켰다. 당시에는 이전 frontmatter와 결과 구성이 활성화되거나 새 Skill을 발견하지 못할 가능성이 있었다. 사용자가 재설치한 뒤 18개 설치 디렉터리가 source와 모두 일치하고 현재 Skill catalog에 pr-request가 표시되는 것을 확인했다. PR #140 이후 이름 변경과 새 설치 목록은 README/install/uninstall 및 현재 source에 반영돼 있으므로 저장소 목록 오류로 보이지 않는다. 최초 설치본의 provenance와 drift 원인은 여전히 미확인이다.

### PR 생성 tool binding의 미확인 부분

FI-12는 pr-request를 참조하고 completion은 pull_request_created를 요구한다. Skill은 값 검증과 요청 결과만 반환한다. Definition은 실제 GitHub create tool을 지정하지 않고, 일반 실행 계약은 실행 가능한 deterministic path를 우선하도록 한다. 현재 session에는 PR create connector tool이 있다. 그러므로 책임 분리 의도는 일관되지만, repository source만 읽었을 때 FI-12에서 선택되는 구체적 tool binding은 식별되지 않는다. PR #150의 성공 관측은 이 한 사례의 실행 성공을 보고하나, tool binding이나 전체 host dispatcher를 설명하지 않는다. 실패가 관측된 결함은 아니다.

### executor 이름과 side effect 오해

- commit은 이름만 보면 commit 생성기처럼 보이지만 실제 외부 Skill은 message proposal이며, Definition adapter도 skill_output으로 소비한다.
- pr-request는 PR 생성으로 오해할 수 있으나 실제 생성 요청값 검증만 한다.
- review-comment는 게시 자체가 아니라 위치·중복을 검토한 게시 초안을 만든다.
- target-harness-code-editor는 이름상 현재 파일 변경 executor로 혼동될 수 있으나 current Definition caller는 없고 README가 호환 자산으로 설명한다.
- github-simple-executor는 실제 비파일 변경이 가능한 실행 단위이며 artifact Skills와 side effect 경계가 다르다.

각 사례는 source에 금지·출력 경계가 있어 현재 잘못 실행된 사례로 확인되지 않았다. 이름만 보고 결함으로 판정하지 않으며 Day 2 trigger confusion 후보로 둔다.

### 책임 중복 또는 과도한 범위

Definition callers와 출력 계약에서 artifact Skill 간 동일한 실행 책임이 중복된 사실은 확인되지 않았다. feature-plan/fix-plan/commit-plan은 대상 이슈·승인 상태·출력 단위가 다르고, pr-proposal/pr-request는 초안과 확정 입력 검증 단계가 다르다. harness의 넓은 범위는 프로젝트 로컬 실행 팀을 생성하는 독립 메타 Skill의 목적과 일치한다. 현재 근거만으로 범위 과다/과소 결함을 주장하지 않는다.

## 13. 변경 후보 분류

| 유형 | 후보와 근거 | 이번 처리 |
| --- | --- | --- |
| 즉시 수정 | 현재 checkout의 README/install/uninstall/Definition name/path inventory에서 수정이 필요한 source 불일치는 확인되지 않음. | source 변경하지 않음. |
| 후속 관측에서 해소된 운영 차이 | 최초 기준선의 user install은 checkout source와 달라 pr-request가 빠져 있었다. | 사용자가 재설치했고, 후속 read-only 비교에서 18개가 모두 일치했다. 추가 설치 작업은 수행하지 않음. |
| 정책 검토 | FI-12가 어떤 구체 GitHub create tool 또는 executor를 선택하는지 host layer와 계약 사이의 mapping을 한 번 실제 flow에서 추적할 필요가 있다. 역할 경계 변경 없이 기존 tool binding이 host에 명시돼 있다면 변경 불필요. | 실제 PR #150 기록만으로 일반화하지 않고 보류. |
| 기능 제안 | 현재 source 근거상 새 Skill, registry, runtime, tool 기능이 필요하다는 증거 없음. | 제안 없음. |
| 보류 | settings의 외부 dependency 관측 시각은 2026-07-11이며 live auth/provider 상태는 확인하지 않음. 최초 설치본 drift의 원인도 미확인. | 외부 설정 또는 설치를 변경하지 않음. |

Phase 2에서 이미 수용된 중앙 runtime, 동시성, 추가 로그 확장을 다시 제안하지 않는다.

## 14. Phase 3 evidence 사용 범위

Phase 3 summary의 실행 기록은 이번 checkout에서 다시 수행한 것이 아니라 과거 결과로 인용한다.

- 실제 Workflow 성공 사례: 2026-12-01에 feature-change에서 implementation으로 넘어가 #148 → #149 → PR #150 및 post-merge 체크까지 완료했다고 기록돼 있다. 이는 한 경로의 실제 성공이며 다른 Definition/host 경로 전체를 일반화하지 않는다.
- 재개 사례: PR #150에서 merge_deferred 상태로 보류한 뒤 사용자의 merge 확정 후 squash merge와 후속 반영이 완료됐다고 기록돼 있다. provider가 과거/새 입력을 내부에서 합성한 상세 규칙은 기록에 없다고 summary가 명시한다.
- provenance 입력 오류 복구: FI-3의 implementation_plan_usable source_reference가 commit-plan과 맞지 않아 invalid_observations로 중단됐다. 정정 후 FI-4에서 implementation_work_unit_phase 누락이 다시 감지됐고, work_pending 관측을 보완해 FI-5로 진행했다고 기록돼 있다. fail-closed와 입력 수정 후 복구의 관측이며 반복성이나 producer의 내부 원인은 미확인이다.
- PR #150에서 수정된 source/test 결함: 기능제안·기능결함 원본 관계 기록 transition 누락, runtime test의 선행 fact 및 집계 runner 등록 누락을 수정했다는 기록이다. 당시 직접 테스트 45/45, 집계 182개 중 176 pass, 0 fail, 6 skipped라고 보고됐으며 GitHub check는 없었다. 현 HEAD에서 재실행하지 않았다.
- 앞선 Skill routing probe: workflow 재개 요청에서 github-agentic-loop·github-state-summary·feature-proposal-triage가 선택되고, 독립 커밋 메시지 요청에서 commit이 선택됐다는 두 probe 기록이 있다. tool invocation은 금지한 소표본 관측이므로 precision/recall 또는 actual side effect 증거가 아니다.

## 15. Day 2–6 평가 후보와 기대 경로

이번 Day에는 activation benchmark, precision/recall, test, Workflow/Harness 실행을 수행하지 않았다. 다음 표는 평가 후보와 기대 선택만 적는다.

| Day | 대표 요청/혼동 사례 | 기대 경로와 평가 기준 |
| --- | --- | --- |
| Day 2: Discovery | 이슈 흐름 이어서 진행 vs 독립 파일 수정/단순 diff review/커밋 메시지 생성 | workflow 의도일 때 github-agentic-loop와 필요한 observation/artifact Skill. 독립 작업에는 loop 미활성화. |
| Day 2: Discovery | PR 초안 작성 vs PR 생성 요청 검증 vs 실제 생성 | pr-proposal → 사용자 draft 확정 → pr-request → 사용자 요청값/차단 질문 판정 → 별도 GitHub mutation tool. 세 단계를 합치지 않는지 확인. |
| Day 2: 혼동 | 커밋 메시지 작성 vs 확정한 메시지로 commit 생성 | 전자는 external commit Skill. 후자는 user-confirmed command/execution 경로를 별도 확인하며 message Skill만으로 side effect가 생기지 않아야 한다. |
| Day 2: 혼동 | review 결과를 thread 초안으로 정리 vs 실제 PR comment 게시 | review-comment는 위치·중복·questions 초안. 게시 요청은 별도의 확정 실행 경로. |
| Day 2: 혼동 | 프로젝트 로컬 Harness 구성 vs 단일 파일 변경 | 독립 하네스 설계 요청은 harness. 확정된 Workflow 파일 수정은 workflow-code-editor. target-harness-code-editor는 일반 trigger로 선택되지 않아야 한다. |
| Day 3: Progressive disclosure | pr-request, review-comment, workflow-code-editor 요청별 first-read와 named-section contract | SKILL.md가 가리키는 필수 계약만 우선 로드하는지, 안전 계약이 늦게 숨겨지지 않는지 정적/실제 read 증거를 분리. |
| Day 4: Ownership | PR 생성, commit, review thread의 산출물·확정값·tool 결과 | artifact Skill, Definition/adapter, structured execution contract, actual tool의 정본 위치를 연결. 계약 중복과 정상적인 test assertion을 구분. |
| Day 5: Handoff | pr-proposal → pr-request → PR create, review executor → review-comment → post | 입력 source, user decision, blocking_questions, tool executor, postcondition/GitHub observation을 단계별 추적. |
| Day 5: Handoff | feature-plan/fix-plan/commit-plan 결과가 downstream fact에 반영되는 경계 | Skill output usability, sourceReference/provenance, Definition consumer와 executor 분리. Phase 3 FI-3/FI-4 사례는 과거 입력 오류와 실제 producer 원인을 분리. |
| Day 6: Description evaluation | github-agentic-loop, pr-request, commit, harness, workflow-code-editor, target-harness-code-editor | 활성/비활성 및 모호 prompt를 사전 정의하고 선택→로드→reference→tool→artifact를 따로 채점. 최초 install drift와 재설치 후 정렬을 서로 다른 기준선 조건으로 기록. |

## 16. 미확인 사항과 다음 관찰 조건

1. 현재 세션의 Codex exact model ID, reasoning effort 및 이 세션에 적용된 skill context budget은 미확인.
2. 현재 claude/code-review 설정은 available=true로 남아 있지만 Claude CLI live authentication, $cc:setup, hook/companion 실행 상태를 이번에 probe하지 않았다.
3. 현재 도구 registry에 GitHub PR create/review tools가 노출돼 있으나 target repository 권한과 실제 선택 tool path는 확인하지 않았다.
4. settings의 checkedAt=2026-07-11은 저장된 capability 관측 시각이지 2026-12-02 live availability가 아니다.
5. 최초 user install drift가 어떤 commit/source로부터 생겼는지, 당시 content difference의 세부 원인은 확인하지 않았다.
6. Phase 3 summary가 인용한 실제 log 및 GitHub 결과는 과거 보고서의 요약이며 이 Day의 실시간 GitHub 조회가 아니다.
7. Definition executor_reference는 direct reference string/null이고, 모든 external host caller의 실제 dispatch 구현이 repository에 포함됐다는 뜻은 아니다.

## 조사 근거 경로

- 공식: https://agentskills.io/specification, https://agentskills.io/, https://developers.openai.com/codex/skills (redirect: https://learn.chatgpt.com/docs/build-skills)
- 설치·목록: README.md, install.sh, uninstall.sh
- 설계: docs/github-workflow-engine.md, docs/workshops/repository-evolution/README.md, roadmap.md, execution-guide.md, phases/phase-04-skill-engineering.md
- Phase 3: docs/reviews/repository-evolution/phase-03/summary.md
- 배포 Skill: .codex-dist/skills/*/SKILL.md
- Workflow 연결: .codex-dist/skills/github-agentic-loop/definitions/*.json, scripts/workflow-definition/implementation-state-adapter.mjs, references/workflow-definition-contract.md, artifact-output-contract.md, structured-execution-contract.md, state-observation-contract.md, target-runtime-bootstrap-contract.md, review-runtime-contract.md, claude-review-executor-contract.md, file-change-execution-contract.md
- 현재 설정: .github-agentic-loop/settings.json
- 외부 Skill/tool 설치 관측: /home/codechaser/.agents/skills/commit/SKILL.md, /home/codechaser/.agents/skills/awesome-code-review/SKILL.md, /home/codechaser/.codex/plugins/cache/sendbird/cc/1.5.0/

