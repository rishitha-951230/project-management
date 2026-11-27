import assert from "node:assert/strict";
import test from "node:test";
import { toProjectData, validateProjectInput } from "./project-data.js";

const validInput = {
    name: "  Office Setup ",
    location: "Johannesburg",
    description: "  New network ",
    projectNumber: " SCTASK0892288 ",
    startDate: "2026-11-01",
    proposalSubmissionDate: "2026-11-03",
    status: "Working on Proposal",
    subStatuses: ["Waiting for SOW"],
    pendingWith: "HCL",
    assignee: "Rishitha",
    poReceivedDate: "",
    remark: "  Waiting on client ",
};

test("project input requires a real date and accepts legacy proposal sub-statuses", () => {
    assert.equal(validateProjectInput(validInput), null);
    assert.match(validateProjectInput({ ...validInput, startDate: "2026-02-30" }), /start date/);
    assert.match(validateProjectInput({ ...validInput, startDate: "" }), /start date/);
    assert.match(validateProjectInput({ ...validInput, proposalSubmissionDate: "2026-02-30" }), /proposal submission date/);
});

test("project data normalizes legacy steps and applies status-specific fields", () => {
    const proposal = toProjectData(validInput, "user-1");
    assert.deepEqual(proposal.subStatuses, ["HCL SOW"]);
    assert.equal(proposal.name, "Office Setup");
    assert.equal(proposal.projectNumber, "SCTASK0892288");
    assert.equal(proposal.projectNumberKey, "SCTASK0892288");
    assert.equal(proposal.description, "New network");
    assert.equal(proposal.remark, "Waiting on client");
    assert.equal(proposal.startDate.toISOString(), "2026-11-01T00:00:00.000Z");
    assert.equal(proposal.proposalSubmissionDate.toISOString(), "2026-11-03T00:00:00.000Z");
    assert.equal(proposal.poReceivedDate, null);
    assert.equal(proposal.createdBy, "user-1");

    const signOff = toProjectData({
        ...validInput,
        status: "Pending for Proposal Sign-Off",
        subStatuses: [],
        pendingWith: "",
    });
    assert.equal(signOff.pendingWith, "Sasol");
});

test("invoicing value is retained if a completed project is reopened", () => {
    const reopened = toProjectData({
        ...validInput,
        status: "Working on Proposal",
        invoicing: true,
    });
    assert.equal(reopened.invoicing, true);
});
