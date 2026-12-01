import assert from "node:assert/strict";
import test from "node:test";

import { evaluateWorkflowDefinition } from "../../scripts/workflow-definition/evaluator.mjs";
import { normalizeFeatureProposalFacts } from "../../scripts/workflow-definition/feature-proposal-state-adapter.mjs";
import { parseJsonFile } from "../../scripts/workflow-definition/parser.mjs";
import { validateWorkflowDefinition } from "../../scripts/workflow-definition/validator.mjs";

const definitionUrl = new URL("../../definitions/feature-proposal.json", import.meta.url);
const statesUrl = new URL("./fixtures/feature-proposal-states.json", import.meta.url);

async function readJson(url) {
  const result = await parseJsonFile(url);
  assert.equal(result.ok, true, result.ok ? "" : result.error.message);
  return result.value;
}

function observation(factId, value, sourceKind, sourceReference, fieldReference = `facts.${factId}`) {
  return {
    fact_id: factId,
    value,
    source_kind: sourceKind,
    source_reference: sourceReference,
    field_reference: fieldReference,
  };
}

function validObservations() {
  return [
    observation("feature_proposal_requested", true, "user_input", "request issue #93"),
    observation("feature_proposal_direction_reflected", true, "github_state", "issue #93"),
    observation("feature_proposal_draft_confirmed", true, "user_input", "draft decision"),
    observation("feature_proposal_issue_closed", true, "github_state", "issue #93"),
    observation("feature_proposal_source_issue_present", true, "local_state", "issue #141", "workflow_context.origin_source_issue_id"),
    observation("feature_proposal_source_issue_related", false, "github_state", "issue #93", "related_issues[issue #141]"),
    observation("feature_proposal_direction", "feature_change", "user_input", "direction decision"),
    observation("feature_proposal_issue_created", true, "github_state", "issue #93"),
  ];
}

function assertAtomicFailure(result, reason) {
  assert.equal(result.status, "stopped");
  assert.equal(result.reason, reason);
  assert.deepEqual(result.normalized_fact_state, {});
  assert.deepEqual(result.evidence_by_fact, {});
  for (const error of result.errors) {
    assert.deepEqual(Object.keys(error), ["code", "path", "message"]);
  }
}

function hasError(result, code, path) {
  return result.errors.some((error) => error.code === code && error.path === path);
}

test("feature-proposal definition parses and passes structural and semantic validation", async () => {
  const [definition, states] = await Promise.all([readJson(definitionUrl), readJson(statesUrl)]);
  const transitionsById = Object.fromEntries(
    definition.transitions.map((transition) => [transition.task_action_id, transition]),
  );
  assert.equal(Object.keys(states).length, 12);
  assert.deepEqual(
    definition.transitions.map((transition) => transition.task_action_id),
    ["FP-1", "FP-2", "FP-3", "FP-4", "FP-5", "FP-6", "FP-7", "FP-8", "FP-9"],
  );
  assert.equal(Object.hasOwn(definition.facts, "next_workflow"), false);
  assert.equal(Object.hasOwn(definition.facts, "feature_proposal_policy_review_transition_completed"), false);
  assert.equal(Object.hasOwn(definition.facts, "feature_proposal_feature_change_transition_completed"), false);
  assert.deepEqual(
    transitionsById["FP-6"].completion_predicate,
    { fact_id: "feature_proposal_issue_closed", operator: "equals", value: true },
  );
  assert.deepEqual(
    transitionsById["FP-7"].completion_predicate,
    { fact_id: "feature_proposal_issue_closed", operator: "equals", value: true },
  );
  assert.deepEqual(transitionsById["FP-6"].next_transition_rules, []);
  assert.deepEqual(transitionsById["FP-7"].next_transition_rules, []);
  const validation = validateWorkflowDefinition(definition);
  assert.equal(validation.valid, true, JSON.stringify(validation.errors));
  assert.deepEqual(validation.errors, []);
});

test("feature-proposal evaluation returns the required action for each representative state without side effects", async () => {
  const [definition, states] = await Promise.all([readJson(definitionUrl), readJson(statesUrl)]);
  const definitionBefore = structuredClone(definition);
  const cases = [
    ["new_request", "FP-1", "issue-creation"],
    ["confirmed_draft", "FP-2", "github-simple-executor"],
    ["created_issue", "FP-3", "feature-proposal-triage"],
    ["direction_confirmed_not_reflected", "FP-4", "github-simple-executor"],
    ["policy_review_direction", "FP-6", "github-simple-executor"],
    ["feature_change_direction", "FP-7", "github-simple-executor"],
    ["do_not_proceed_direction", "FP-5", "github-simple-executor"],
  ];

  for (const [name, taskActionId, executorReference] of cases) {
    const state = structuredClone(states[name]);
    const stateBefore = structuredClone(state);
    const result = evaluateWorkflowDefinition(definition, state);

    assert.equal(result.status, "action_required", name);
    assert.equal(result.task_action_id, taskActionId, name);
    assert.equal(result.executor_reference, executorReference, name);
    assert.deepEqual(state, stateBefore, name);
  }
  assert.deepEqual(definition, definitionBefore);
});

test("feature-proposal records a source issue before triage and skips relation work when absent", async () => {
  const [definition, states] = await Promise.all([readJson(definitionUrl), readJson(statesUrl)]);
  const noSource = evaluateWorkflowDefinition(definition, states.created_issue);
  assert.equal(noSource.status, "action_required");
  assert.equal(noSource.task_action_id, "FP-3");

  const sourceIssueProvided = {
    ...states.created_issue,
    feature_proposal_source_issue_present: true,
    feature_proposal_source_issue_related: false,
  };
  const relationRequired = evaluateWorkflowDefinition(definition, sourceIssueProvided);
  assert.equal(relationRequired.status, "action_required");
  assert.equal(relationRequired.task_action_id, "FP-9");
  assert.equal(relationRequired.executor_reference, "github-simple-executor");

  const relationRecorded = {
    ...sourceIssueProvided,
    feature_proposal_source_issue_related: true,
  };
  const triageReady = evaluateWorkflowDefinition(definition, relationRecorded);
  assert.equal(triageReady.status, "action_required");
  assert.equal(triageReady.task_action_id, "FP-3");
});

test("feature-proposal completes each branch when its own close conditions are met", async () => {
  const [definition, states] = await Promise.all([readJson(definitionUrl), readJson(statesUrl)]);
  for (const [name, taskActionId] of [
    ["completed_do_not_proceed", "FP-8"],
    ["completed_policy_review", "FP-6"],
    ["completed_feature_change", "FP-7"],
  ]) {
    assert.deepEqual(
      evaluateWorkflowDefinition(definition, states[name]),
      { status: "completed", task_action_id: taskActionId },
      name,
    );
  }
});

test("feature-proposal successor directions complete without waiting for a successor workflow fact", async () => {
  const [definition, states] = await Promise.all([readJson(definitionUrl), readJson(statesUrl)]);
  for (const [name, actionId] of [
    ["policy_review_direction", "FP-6"],
    ["feature_change_direction", "FP-7"],
  ]) {
    const result = evaluateWorkflowDefinition(definition, states[name]);
    assert.equal(result.status, "action_required", name);
    assert.equal(result.task_action_id, actionId, name);
    assert.equal(result.executor_reference, "github-simple-executor", name);
    assert.deepEqual(result.user_decision_options, [], name);
    assert.deepEqual(result.completion_predicate, {
      fact_id: "feature_proposal_issue_closed",
      operator: "equals",
      value: true,
    }, name);
  }
  assert.deepEqual(
    evaluateWorkflowDefinition(definition, states.policy_review_closed),
    { status: "completed", task_action_id: "FP-6" },
  );
  assert.deepEqual(
    evaluateWorkflowDefinition(definition, states.feature_change_closed),
    { status: "completed", task_action_id: "FP-7" },
  );
});

test("feature-proposal adapter maps observations in definition order and preserves copied evidence", async () => {
  const definition = await readJson(definitionUrl);
  const observations = validObservations();
  const definitionBefore = structuredClone(definition);
  const observationsBefore = structuredClone(observations);
  const result = normalizeFeatureProposalFacts(definition, observations);
  const repeatedResult = normalizeFeatureProposalFacts(definition, observations);

  assert.equal(result.status, "normalized");
  assert.equal(result.workflow_id, "feature-proposal");
  assert.equal(JSON.stringify(result), JSON.stringify(repeatedResult));
  assert.deepEqual(Object.keys(result.normalized_fact_state), Object.keys(definition.facts));
  assert.deepEqual(Object.keys(result.evidence_by_fact), Object.keys(definition.facts));
  assert.deepEqual(result.evidence_by_fact.feature_proposal_direction, [{
    source_kind: "user_input",
    source_reference: "direction decision",
    field_reference: "facts.feature_proposal_direction",
  }]);
  assert.equal(result.normalized_fact_state.feature_proposal_source_issue_present, true);
  assert.notEqual(result.evidence_by_fact.feature_proposal_requested[0], observations[0]);
  assert.deepEqual(definition, definitionBefore);
  assert.deepEqual(observations, observationsBefore);
});

test("feature-proposal source relation evidence preserves the exact source issue ID", async () => {
  const definition = await readJson(definitionUrl);
  const result = normalizeFeatureProposalFacts(definition, [
    observation("feature_proposal_source_issue_present", true, "local_state", "issue #141", "workflow_context.origin_source_issue_id"),
    observation("feature_proposal_source_issue_related", true, "github_state", "issue #93", "related_issues[issue #141]"),
  ]);

  assert.equal(result.status, "normalized");
  assert.deepEqual(result.evidence_by_fact.feature_proposal_source_issue_present, [{
    source_kind: "local_state",
    source_reference: "issue #141",
    field_reference: "workflow_context.origin_source_issue_id",
  }]);
  assert.deepEqual(result.evidence_by_fact.feature_proposal_source_issue_related, [{
    source_kind: "github_state",
    source_reference: "issue #93",
    field_reference: "related_issues[issue #141]",
  }]);
});

test("feature-proposal adapter rejects wrong observation sources atomically", async () => {
  const definition = await readJson(definitionUrl);
  const wrongDirectionSource = normalizeFeatureProposalFacts(definition, [
    observation("feature_proposal_direction", "feature_change", "skill_output", "feature-proposal-triage"),
  ]);
  assertAtomicFailure(wrongDirectionSource, "invalid_observations");
  assert.equal(hasError(
    wrongDirectionSource,
    "observation.source_kind.mismatch",
    "/observations/0/source_kind",
  ), true);

  const wrongGitHubSource = normalizeFeatureProposalFacts(definition, [
    observation("feature_proposal_issue_created", true, "user_input", "request issue #93"),
  ]);
  assertAtomicFailure(wrongGitHubSource, "invalid_observations");
  assert.equal(hasError(
    wrongGitHubSource,
    "observation.source_kind.mismatch",
    "/observations/0/source_kind",
  ), true);

});

test("feature-proposal adapter rejects missing and unexpected source contracts before observations", async () => {
  const definition = await readJson(definitionUrl);
  const missingContractDefinition = structuredClone(definition);
  missingContractDefinition.facts.uncontracted_fact = [true, false];
  const missingContract = normalizeFeatureProposalFacts(missingContractDefinition, null);
  assertAtomicFailure(missingContract, "source_contract_mismatch");
  assert.deepEqual(missingContract.errors, [{
    code: "source_contract.missing",
    path: "/facts/uncontracted_fact",
    message: "Missing source contract for fact_id uncontracted_fact.",
  }]);

  const unexpectedContractDefinition = structuredClone(definition);
  delete unexpectedContractDefinition.facts.feature_proposal_requested;
  const unexpectedContract = normalizeFeatureProposalFacts(unexpectedContractDefinition, null);
  assertAtomicFailure(unexpectedContract, "source_contract_mismatch");
  assert.deepEqual(unexpectedContract.errors, [{
    code: "source_contract.unexpected",
    path: "/source_contracts/feature_proposal_requested",
    message: "Unexpected source contract for fact_id feature_proposal_requested.",
  }]);
});

test("feature-proposal adapter rejects malformed and duplicate observations without mutation", async () => {
  const definition = await readJson(definitionUrl);
  const observations = [
    { ...observation("feature_proposal_requested", true, "user_input", "request"), extra: true },
    { fact_id: "feature_proposal_issue_created", value: true, source_kind: "github_state", source_reference: "issue #93" },
    null,
  ];
  const definitionBefore = structuredClone(definition);
  const observationsBefore = structuredClone(observations);
  const malformed = normalizeFeatureProposalFacts(definition, observations);

  assertAtomicFailure(malformed, "invalid_observations");
  assert.equal(hasError(malformed, "object.additional_property", "/observations/0/extra"), true);
  assert.equal(hasError(malformed, "observation.required", "/observations/1/field_reference"), true);
  assert.equal(hasError(malformed, "observation.type", "/observations/2"), true);
  assert.deepEqual(definition, definitionBefore);
  assert.deepEqual(observations, observationsBefore);

  const duplicate = normalizeFeatureProposalFacts(definition, [
    observation("feature_proposal_requested", true, "user_input", "request"),
    observation("feature_proposal_requested", true, "user_input", "request"),
  ]);
  assertAtomicFailure(duplicate, "invalid_fact_candidates");
  assert.equal(hasError(duplicate, "candidate.fact_id.duplicate", "/candidates/1/fact_id"), true);
});
