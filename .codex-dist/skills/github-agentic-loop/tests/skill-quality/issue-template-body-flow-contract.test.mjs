import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const workflowRoot = new URL("../../", import.meta.url);
const skillRoot = new URL("../../../", import.meta.url);

const templates = [
  {
    name: "feature proposal",
    path: new URL("../../../../../.github/ISSUE_TEMPLATE/proposal_template.md", import.meta.url),
    sections: [
      "무엇을 제안하나요?",
      "왜 필요한가요?",
      "현재 상태는 어떤가요?",
      "판단 결과",
      "판단 근거",
      "완료 기준은 무엇인가요?",
    ],
  },
  {
    name: "policy review",
    path: new URL("../../../../../.github/ISSUE_TEMPLATE/decision_template.md", import.meta.url),
    sections: [
      "무엇을 결정해야 하나요?",
      "왜 지금 필요한가요?",
      "선택지는 무엇인가요?",
      "검토 결과",
      "후속 작업은 무엇인가요?",
      "연관 이슈",
    ],
  },
  {
    name: "feature change",
    path: new URL("../../../../../.github/ISSUE_TEMPLATE/feature_template.md", import.meta.url),
    sections: [
      "어떤 기능을 변경하려 하나요?",
      "왜 필요한가요?",
      "작업 범위는 어디까지인가요?",
      "어떤 효과가 기대되나요?",
      "완료 기준은 무엇인가요?",
      "추가 정보",
      "연관 이슈",
    ],
  },
  {
    name: "feature fix",
    path: new URL("../../../../../.github/ISSUE_TEMPLATE/fix_template.md", import.meta.url),
    sections: [
      "어떤 문제가 있나요?",
      "문제 유형은 무엇인가요?",
      "재현 과정 또는 확인 위치가 어떻게 되나요?",
      "올바른 동작은 어떻게 되나요?",
      "원인과 해결 방향은 무엇인가요?",
      "완료 기준은 무엇인가요?",
      "추가 정보",
    ],
  },
];

const workflowPaths = {
  "feature-proposal": new URL("definitions/feature-proposal.json", workflowRoot),
  "policy-review": new URL("definitions/policy-review.json", workflowRoot),
  "feature-change": new URL("definitions/feature-change.json", workflowRoot),
  "feature-fix": new URL("definitions/feature-fix.json", workflowRoot),
  implementation: new URL("definitions/implementation.json", workflowRoot),
};

const issueBodyWriters = [
  ["feature-proposal", "FP-4", "feature_proposal_direction_reflected"],
  ["policy-review", "PR-4", "policy_design_reflected"],
  ["policy-review", "PR-6", "design_document_result_reflected"],
  ["policy-review", "PR-8", "feature_change_transition_reflected"],
  ["policy-review", "PR-11", "feature_change_transition_reflected"],
  ["feature-change", "FC-4", "feature_plan_reflected"],
  ["feature-fix", "FF-5", "feature_fix_plan_reflected"],
  ["implementation", "FI-4", "implementation_plan_reflected"],
];

const issueCreationStages = [
  ["feature-proposal", "FP-1", "FP-2", "feature_proposal_issue_created"],
  ["policy-review", "PR-1", "PR-2", "policy_review_issue_created"],
  ["feature-change", "FC-1", "FC-2", "feature_change_issue_created"],
  ["feature-fix", "FF-1", "FF-2", "feature_fix_issue_created"],
];

const sourceIssueRelationStages = [
  ["feature-proposal", "FP-2", "FP-9", "FP-3", "feature_proposal_source_issue_present", "feature_proposal_source_issue_related"],
  ["feature-fix", "FF-2", "FF-9", "FF-3", "feature_fix_source_issue_present", "feature_fix_source_issue_related"],
];

const bodyReaders = [
  {
    name: "feature-proposal-triage",
    sections: ["무엇을 제안하나요?", "왜 필요한가요?", "현재 상태는 어떤가요?"],
  },
  {
    name: "policy-plan",
    sections: ["무엇을 결정해야 하나요?", "왜 지금 필요한가요?", "선택지는 무엇인가요?"],
  },
  {
    name: "policy-review-next-triage",
    sections: [
      "검토 결과",
      "어떤 기능을 변경하려 하나요?",
      "작업 범위는 어디까지인가요?",
      "완료 기준은 무엇인가요?",
      "추가 정보 > 세부 구현 계획",
    ],
  },
  {
    name: "feature-plan",
    sections: ["어떤 기능을 변경하려 하나요?", "작업 범위는 어디까지인가요?", "완료 기준은 무엇인가요?"],
  },
  {
    name: "fix-analysis",
    sections: [
      "어떤 문제가 있나요?",
      "문제 유형은 무엇인가요?",
      "재현 과정 또는 확인 위치가 어떻게 되나요?",
      "올바른 동작은 어떻게 되나요?",
      "원인과 해결 방향은 무엇인가요?",
      "완료 기준은 무엇인가요?",
    ],
  },
  {
    name: "fix-plan",
    sections: [
      "어떤 문제가 있나요?",
      "원인과 해결 방향은 무엇인가요?",
      "완료 기준은 무엇인가요?",
      "추가 정보",
    ],
  },
  {
    name: "branch-proposal",
    sections: [
      "추가 정보 > 세부 구현 계획 > 브랜치/PR 단위",
      "작업 범위는 어디까지인가요?",
      "완료 기준은 무엇인가요?",
    ],
  },
  {
    name: "commit-plan",
    sections: [
      "추가 정보 > 세부 구현 계획 > 브랜치/PR 단위",
      "작업 범위는 어디까지인가요?",
      "완료 기준은 무엇인가요?",
    ],
  },
];

async function read(url) {
  return readFile(url, "utf8");
}

async function readWorkflow(name) {
  return JSON.parse(await read(workflowPaths[name]));
}

function factIds(value) {
  if (Array.isArray(value)) return value.flatMap(factIds);
  if (!value || typeof value !== "object") return [];

  return [
    ...(typeof value.fact_id === "string" ? [value.fact_id] : []),
    ...Object.values(value).flatMap(factIds),
  ];
}

test("the four issue templates retain their own section names and order", async () => {
  for (const template of templates) {
    const body = await read(template.path);
    let previousIndex = -1;

    for (const section of template.sections) {
      const index = body.indexOf(`**${section}`);
      assert.ok(index > previousIndex, `${template.name} is missing or reorders ${section}`);
      previousIndex = index;
    }
  }
});

test("body-reflection workflow actions map to their template issue updates", async () => {
  const workflows = new Map(
    await Promise.all(
      Object.keys(workflowPaths).map(async (name) => [name, await readWorkflow(name)]),
    ),
  );

  for (const [workflowName, actionId, expectedFact] of issueBodyWriters) {
    const action = workflows
      .get(workflowName)
      .transitions.find(({ task_action_id }) => task_action_id === actionId);

    assert.ok(action, `${workflowName} is missing ${actionId}`);
    assert.equal(action.executor_reference, "github-simple-executor", `${actionId} executor`);
    assert.ok(
      JSON.stringify(action.completion_predicate).includes(expectedFact),
      `${actionId} does not observe ${expectedFact}`,
    );
  }
});

test("every issue-body reflection action is covered by the location-resolution contract", async () => {
  const workflows = new Map(
    await Promise.all(
      Object.keys(workflowPaths).map(async (name) => [name, await readWorkflow(name)]),
    ),
  );
  const reflectedActions = [...workflows].flatMap(([workflowName, workflow]) =>
    workflow.transitions
      .filter(
        ({ completion_predicate, executor_reference }) =>
          executor_reference === "github-simple-executor" &&
          factIds(completion_predicate).some((factId) => factId.endsWith("_reflected")),
      )
      .map(({ task_action_id }) => `${workflowName}/${task_action_id}`),
  );
  const registeredActions = issueBodyWriters.map(([workflowName, actionId]) =>
    `${workflowName}/${actionId}`,
  );

  assert.deepEqual(reflectedActions.sort(), registeredActions.sort());

  const contract = await read(new URL("references/issue-body-structure-contract.md", workflowRoot));
  for (const requiredField of ["작업", "대상", "근거", "위치", "변경", "보존"]) {
    assert.ok(contract.includes(`| ${requiredField} |`), `missing body location-map field: ${requiredField}`);
  }
  assert.match(contract, /정확한 섹션 경로/);
  assert.match(contract, /구조화 실행 요청에 포함/);
  assert.match(contract, /위치를 하나로 정할 수 없으면[\s\S]*사용자에게 제시해 결정/);

  const executor = await read(new URL("github-simple-executor/SKILL.md", skillRoot));
  assert.match(executor, /본문 반영 위치표/);
  assert.match(executor, /섹션 경로.*변경값과 보존 범위/);
  assert.match(executor, /위치 선택이나 확정 내용의 재해석은 하지 않는다/);
  assert.match(executor, /대상·섹션 경로·변경값을 유일하게 확인할 수 없으면 수행하지 않고/);
});

test("every issue-body creation action is connected to its template Skill", async () => {
  const workflows = new Map(
    await Promise.all(
      Object.keys(workflowPaths).map(async (name) => [name, await readWorkflow(name)]),
    ),
  );
  const createdActions = [...workflows].flatMap(([workflowName, workflow]) =>
    workflow.transitions
      .filter(
        ({ completion_predicate, executor_reference }) =>
          executor_reference === "github-simple-executor" &&
          factIds(completion_predicate).some((factId) => factId.endsWith("_issue_created")),
      )
      .map(({ task_action_id }) => `${workflowName}/${task_action_id}`),
  );
  const registeredActions = issueCreationStages.map(([workflowName, , createId]) =>
    `${workflowName}/${createId}`,
  );

  assert.deepEqual(createdActions.sort(), registeredActions.sort());
});

test("each issue type connects its draft Skill to the matching issue creation action", async () => {
  const workflows = new Map(
    await Promise.all(
      Object.keys(workflowPaths).map(async (name) => [name, await readWorkflow(name)]),
    ),
  );

  for (const [workflowName, draftId, createId, expectedFact] of issueCreationStages) {
    const transitions = workflows.get(workflowName).transitions;
    const draft = transitions.find(({ task_action_id }) => task_action_id === draftId);
    const create = transitions.find(({ task_action_id }) => task_action_id === createId);

    assert.ok(draft, `${workflowName} is missing ${draftId}`);
    assert.equal(draft.executor_reference, "issue-creation", `${draftId} executor`);
    assert.ok(create, `${workflowName} is missing ${createId}`);
    assert.equal(create.executor_reference, "github-simple-executor", `${createId} executor`);
    assert.ok(
      JSON.stringify(create.completion_predicate).includes(expectedFact),
      `${createId} does not observe ${expectedFact}`,
    );
  }
});

test("source-linked issue creation records its GitHub relation before downstream workflow work", async () => {
  const workflows = new Map(
    await Promise.all(
      Object.keys(workflowPaths).map(async (name) => [name, await readWorkflow(name)]),
    ),
  );
  const transitionContract = await read(new URL("references/issue-transition-execution-contract.md", workflowRoot));

  for (const [workflowName, createId, relationId, nextId, sourcePresentFact, relationFact] of sourceIssueRelationStages) {
    const transitions = workflows.get(workflowName).transitions;
    const create = transitions.find(({ task_action_id }) => task_action_id === createId);
    const relation = transitions.find(({ task_action_id }) => task_action_id === relationId);
    const next = transitions.find(({ task_action_id }) => task_action_id === nextId);

    assert.deepEqual(create.next_transition_rules.map(({ condition, task_action_id }) => [condition?.fact_id, condition?.value, task_action_id]), [
      [sourcePresentFact, true, relationId],
      [sourcePresentFact, false, nextId],
    ]);
    assert.equal(relation.executor_reference, "github-simple-executor");
    assert.ok(JSON.stringify(relation.completion_predicate).includes(relationFact));
    assert.deepEqual(relation.next_transition_rules, [{ condition: null, task_action_id: nextId }]);
    assert.ok(JSON.stringify(next.normalized_fact_conditions).includes(sourcePresentFact));
    assert.ok(JSON.stringify(next.normalized_fact_conditions).includes(relationFact));
  }

  assert.match(transitionContract, /새 기능제안·기능결함의 관계 기록/);
  assert.match(transitionContract, /source-present\s+fact evidence가 가리키는 정확한 원본 Issue ID/);
  assert.match(transitionContract, /현재 `source_issue_id`가 생성된 새 이슈를 가리키게 된 뒤에도 원본 ID/);
});

test("issue creation and downstream Skills activate the shared body-structure contract", async () => {
  const contract = await read(new URL("references/issue-body-structure-contract.md", workflowRoot));
  const issueCreation = await read(new URL("issue-creation/SKILL.md", skillRoot));

  assert.match(contract, /해당 템플릿의 섹션을 한 번씩 같은 순서/);
  assert.match(contract, /변경 대상이 아닌 문장은 현재 구조와 표현을 유지/);
  assert.match(contract, /모든 문서에 공통인 제목 단계를 정하지 않는다/);
  assert.match(issueCreation, /issue-body-structure-contract\.md/);

  for (const reader of bodyReaders) {
    const skill = await read(new URL(`${reader.name}/SKILL.md`, skillRoot));
    assert.match(skill, /issue-body-structure-contract\.md/, reader.name);

    for (const section of reader.sections) {
      assert.ok(skill.includes(section), `${reader.name} does not identify ${section}`);
    }
  }
});

test("issue creation records relationship descriptions only when the template has a section", async () => {
  const issueCreation = await read(new URL("issue-creation/SKILL.md", skillRoot));
  const proposalTemplate = await read(templates[0].path);
  const policyReviewTemplate = await read(templates[1].path);
  const featureChangeTemplate = await read(templates[2].path);
  const fixTemplate = await read(templates[3].path);

  assert.doesNotMatch(proposalTemplate, /\*\*연관 이슈/);
  assert.match(policyReviewTemplate, /\*\*연관 이슈/);
  assert.match(featureChangeTemplate, /\*\*연관 이슈/);
  assert.doesNotMatch(fixTemplate, /\*\*연관 이슈/);
  assert.match(issueCreation, /대상 템플릿에 `연관 이슈` 섹션이 있으면/);
  assert.match(issueCreation, /섹션이 없으면 템플릿 구조를 유지하며 섹션을 추가하지 않는다/);
  assert.match(issueCreation, /GitHub related-issue 관계로 연결한다/);
  assert.match(issueCreation, /`연관 이슈` 섹션이 있는 템플릿에서 연관 이슈가 없으면 `N\/A`/);
});
