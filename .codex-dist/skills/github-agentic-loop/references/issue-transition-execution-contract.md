# 이슈 전환 실행 계약

이 문서는 선택된 Workflow의 작업이 원본 이슈의 방향·범위를 반영하거나, 원본 이슈를 종료하거나,
후속 이슈를 생성·갱신할 때 적용한다. 작업과 완료 조건은 Definition과 evaluator가 소유하며, 이 문서는
해당 작업들의 실행 순서와 후속 이슈 대상 연결을 정의한다. 공통 실행 요청·결과는
`structured-execution-contract.md`, 사용자 입력 해석은 `user-decision-contract.md`, 상태 출처와 근거는
`state-observation-contract.md`를 따른다.

## 종료 후 이슈 유형 전환 순서

다음 세 경로는 원본 이슈의 상태 반영(`reflect`), 원본 이슈 종료(`close`), 후속 이슈 생성 또는
갱신(`transition`)을 서로 다른 작업과 완료 조건으로 유지한다.

- 기능제안 → 정책검토
- 기능제안 → 기능변경
- 정책검토 → 기능변경

세 경로의 기본 실행 순서는 `reflect → close → transition`이다. Workflow Engine은 먼저 원본 이슈에 확정된
방향과 범위를 반영하고, 원본 이슈가 종료됐다는 GitHub fact를 관측한 뒤에만 후속 이슈를 생성하거나 갱신한다.
정책검토에서 기존 기능변경 이슈를 갱신하는 경로는 정확한 대상을 보존해야 하므로
`reflect → 대상 관계 기록 → close → transition` 순서다. 후속 전환 완료 fact가 먼저 관측됐더라도 원본 이슈가
열려 있으면 `transition` 작업을 시작하거나 완료된 것으로 판정하지 않는다.

기능제안에서 정책검토 또는 기능변경으로 가는 1:1 경로와 정책검토에서 새 기능변경 Workflow로 가는 경로는
원본 Workflow가 방향 반영 및 원본 이슈 종료를 확인해 `completed`를 반환한 뒤 orchestration이 후속 Workflow를
시작한다. 새 이슈 생성은 후속 Workflow가 맡는다. 정책검토에서 기존 기능변경 이슈를 갱신하는 경로는 원본 종료 후
선택 대상 이슈를 갱신하고 정책검토 Workflow를 완료한다. 그 대상은 원본 정책검토 이슈의 GitHub related-issue
관계에서 읽으며, 기존 기능변경 Workflow를 자동 재개하지 않는다.

## 기존 기능변경 대상 선택과 관계 기록

정책검토 Workflow에서 기존 기능변경 이슈를 고를 때는 전환 방향과 정확한 대상 Issue ID를 같은 사용자 결정에
포함한다. ID가 빠졌거나 후보를 구별할 수 없으면 해당 대상 선택 작업을 완료하지 않고 정확한 번호를 다시 요청한다.
`feature_change_transition_target_issue_selected=true`는 정확한 ID가 사용자 결정에 명시된 경우에만 정규화한다.

기존 대상 경로의 `PR-9` 관계 기록 요청은 `target_ids_or_files`에 사용자가 선택한 정확한 기능변경 이슈 ID를
넣는다. 관계가 아직 없는 최초 실행에서는 이 선택 ID를 기준으로 GitHub related-issue 관계를 기록한다. 대상이 열린
기능변경 이슈인지, 원본에 상충·복수 관계가 없는지 확인해 실행한다. 이미 다른 대상·복수 대상·종료된 대상·유형
불일치가 있으면 추가 관계를 기록하지 않고 중단한다. 사후조건은 원본과 정확히 하나의 선택된 열린 기능변경 이슈
사이에 관계가 존재하는 것이다.

기존 대상 갱신을 위한 `PR-11` 구조화 실행 요청의 `target_ids_or_files`에는 사용자가 선택하고 원본 정책검토 이슈와
연결된 정확한 기능변경 이슈 ID를 넣는다. 이 ID를 관계 관측에서 확인하지 못하거나 대상이 여러 개·종료 상태·유형
불일치이면 요청을 만들거나 실행하지 않고 중단한다. 선택 기록이 이미 존재해야 하는 재개에서는 사용자의 재선택을
대신 요구하지 않고 관계의 기록·조회 원인을 바로잡는다.

기존 기능변경 대상을 선택한 경로의 `PR-9`는 `target_ids_or_files`의 Issue ID로 GitHub related-issue 관계를
기록하고, `feature_change_transition_target_related=true`가 관측될 때만 완료한다. 이 작업은 원본 정책검토 이슈
종료 작업인 `PR-10`보다 먼저 수행한다. `PR-10`은 이 관계 fact를 선행조건으로 요구하고, `PR-11`은 같은 관계에서
확인한 ID를 사용해 기존 이슈를 갱신한다. 관계 fact는 선택한 대상과 실제 관계의 일치, 대상의 열린 상태와
기능변경 유형을 확인한 관측 결과이지, 대상 ID 자체를 담는 별도 ID fact는 아니다. 사용자가 선택한 ID와 관계
관측·실행 요청을 연결하는 실제 host producer는 별도로 확인되어야 한다.

## 원본 이슈가 있는 새 기능제안·기능결함의 관계 기록

새 기능제안 또는 기능결함 초안 작성 요청에 원본 이슈가 있으면 `feature_proposal_source_issue_present` 또는
`feature_fix_source_issue_present`에 그 사실과 정확한 원본 Issue ID를 보존한다. 이 근거는 새 이슈가 생성된 뒤에도
재개 가능한 실행 로그에 남긴다. 현재 `source_issue_id`가 생성된 새 이슈를 가리키게 된 뒤에도 원본 ID는 이 근거에서
가져온다.

`FP-2`와 `FF-2`는 새 이슈 생성만 완료한다. source-present fact가 `true`이면 Workflow는 각각 `FP-9` 또는 `FF-9`에서
새 이슈와 원본 이슈의 GitHub related-issue 관계를 기록하고, 대응하는 `*_source_issue_related=true`가 관측된 뒤
`FP-3` 또는 `FF-3`으로 진행한다. fact가 `false`이면 관계 기록을 건너뛰고 기존 다음 단계로 간다.

`FP-9`와 `FF-9` 실행 요청에서 `base_issue_or_pr`는 생성된 새 이슈이고, `target_ids_or_files`에는 source-present
fact evidence가 가리키는 정확한 원본 Issue ID를 넣는다. relation fact는 새 이슈를 `source_reference=issue #<ID>`로,
원본을 `field_reference=related_issues[issue #<ID>]`로 대조해 대상 ID가 원본과 일치할 때만 `true`가 된다. source ID가
없거나 모호하거나 서로 다르면 다른 본문 정보에서 추정하지 않고 관계 기록을 중단한다.

최초 `PR-7` 선택은 정확한 Issue ID를 함께 받아
`feature_change_transition_target_issue_selected=true` (`user_input`)로 기록해야 완료된다. Fact에는 ID 값이 없으므로
`PR-9` 실행 요청의 대상은 같은 사용자 입력에서 받은 Issue ID여야 한다. 선택 fact가 true여도 요청 대상이 없거나
다르면 `PR-9`를 실행하지 않는다. 재개에서는 이미 기록된 `feature_change_transition_target_related=true` 관계가
선택 identity를 보존하므로 원래 user-input fact를 다시 요구하지 않는다. 관계 기록 전 재개라면 같은 요청의 원래
사용자 입력 또는 구조화 실행 요청에서 Issue ID를 복원해야 하며, 그 근거가 없으면 사용자에게 재선택을 요구하지 않고
중단한다.

후속 `transition` 작업의 `normalized_fact_conditions`가 앞선 반영·종료 fact를 반복하는 것은 evaluator가 그 작업을
계산할 때 close-first 선행조건을 다시 확인하기 위한 방어 조건이다. 순차 평가에서 이미 확인했다는 이유로 이 조건을
제거하지 않는다. 원본 이슈 종료 뒤 기존 대상 관계가 없거나 불일치하면 다른 대상으로 추측하거나 다시 선택하게 하지
않고 관계 기록·조회 원인을 바로잡을 때까지 중단한다. 새 이슈 번호를 닫힌 원본 이슈에 독립된 완료 fact로 기록하지
않는다. 후속 관계는 GitHub related-issue 관계에서 읽는다.
