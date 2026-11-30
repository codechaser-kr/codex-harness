import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const urls = {
  featureTemplate: new URL(
    "../../../../../.github/ISSUE_TEMPLATE/feature_template.md",
    import.meta.url,
  ),
  githubTemplates: new URL("../../references/github-templates.md", import.meta.url),
  issueCreation: new URL("../../../issue-creation/SKILL.md", import.meta.url),
  featurePlan: new URL("../../../feature-plan/SKILL.md", import.meta.url),
  artifactOutput: new URL("../../references/artifact-output-contract.md", import.meta.url),
  workflowSkill: new URL("../../SKILL.md", import.meta.url),
};

async function read(name) {
  return readFile(urls[name], "utf8");
}

test("feature-change draft places an empty plan subsection under supplementary information", async () => {
  const [featureTemplate, githubTemplates, issueCreation] = await Promise.all([
    read("featureTemplate"),
    read("githubTemplates"),
    read("issueCreation"),
  ]);
  const featureSection =
    githubTemplates.match(/### 기능변경\n([\s\S]*?)(?=\n### |$)/)?.[1] ?? "";

  assert.ok(featureTemplate.indexOf("**추가 정보**") >= 0);
  assert.ok(
    featureTemplate.indexOf("**연관 이슈") > featureTemplate.indexOf("**추가 정보**"),
  );
  assert.match(featureSection, /기능변경 초안에는 `추가 정보` 아래에 `세부 구현 계획` 하위 섹션/);
  assert.match(featureSection, /이슈 초안 단계에서는 하위 섹션을 비워 두고/);
  assert.match(issueCreation, /기능변경 초안의 `추가 정보` 아래에 `세부 구현 계획` 하위 섹션/);
  assert.match(issueCreation, /초안 단계에서는 섹션을 비워 두고, 계획 내용은 `feature-plan` 결과가 사용자 확정된 뒤/);
});

test("confirmed feature plans expose the fields required by the issue contract", async () => {
  const [githubTemplates, featurePlan, artifactOutput] = await Promise.all([
    read("githubTemplates"),
    read("featurePlan"),
    read("artifactOutput"),
  ]);
  const featureSection =
    githubTemplates.match(/### 기능변경\n([\s\S]*?)(?=\n### |$)/)?.[1] ?? "";
  const featurePlanRule =
    artifactOutput.match(/### 기능 변경 계획\(`feature-plan`\) 출력 판정 규칙\n([\s\S]*?)(?=\n### |$)/)?.[1] ??
    "";

  assert.match(featureSection, /`계획 근거`, `브랜치\/PR 단위`, `실행 그룹`, `실행 그룹 순서`/);
  for (const field of ["단위 ID", "작업 내용", "수정 대상", "선행 조건", "검증 기준"]) {
    assert.ok(featureSection.includes(field), `issue contract is missing ${field}`);
    assert.ok(featurePlan.includes(field), `feature-plan output is missing ${field}`);
    assert.ok(featurePlanRule.includes(field), `artifact output rule is missing ${field}`);
  }
  assert.match(
    featureSection,
    /작업 범위에는 각 브랜치\/PR 단위 ID와 해당 단위의 작업 내용을 일대일로 기록하고, 완료 기준에는 같은 ID와 작업 내용이 일대일로 대응하는 체크항목/,
  );
});

test("workflow guidance reflects the confirmed plan while preserving other issue content", async () => {
  const workflowSkill = await read("workflowSkill");
  const reflectionInstructions =
    workflowSkill.match(/기능변경 계획이 확정되면[\s\S]*?(?=\n\n## |$)/)?.[0] ?? "";

  assert.match(reflectionInstructions, /`작업 범위`[\s\S]*`완료 기준`/);
  assert.match(reflectionInstructions, /일대일로 대응하는 미완료 체크항목/);
  assert.match(reflectionInstructions, /`추가 정보` 아래 `세부 구현 계획`/);
  for (const field of ["계획 근거", "실행 그룹", "실행 그룹 순서", "수정 대상", "선행 조건", "검증 기준"]) {
    assert.ok(reflectionInstructions.includes(field), `workflow guidance is missing ${field}`);
  }
  assert.match(reflectionInstructions, /기존 내용을 유지하며/);
  assert.match(reflectionInstructions, /다시 관측해 계획 반영값과 이슈 상태를 확인/);
});
