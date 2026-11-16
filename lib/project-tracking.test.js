import assert from "node:assert/strict";
import test from "node:test";
import { getOverdueInfo } from "./project-tracking.js";

test("scope projects become overdue only after the 10-day deadline", () => {
    const project = {
        status: "Working on Scope Understanding",
        startDate: "2026-11-01",
    };

    assert.equal(getOverdueInfo(project, new Date("2026-11-11T12:00:00Z")), null);
    assert.deepEqual(getOverdueInfo(project, new Date("2026-11-12T12:00:00Z")), {
        baseDate: "2026-11-01",
        deadline: "2026-11-11",
        overdueDays: 1,
    });
});

test("WIP deadlines require a PO date and closed projects are never overdue", () => {
    assert.equal(getOverdueInfo({ status: "WIP by HCL" }, new Date("2026-12-31")), null);
    assert.deepEqual(
        getOverdueInfo({
            status: "WIP by HCL",
            poReceivedDate: "2026-11-05",
        }, new Date("2026-12-06T12:00:00Z")),
        {
            baseDate: "2026-11-05",
            deadline: "2026-12-05",
            overdueDays: 1,
        }
    );
    assert.equal(
        getOverdueInfo({ status: "Closed Complete", startDate: "2020-01-01" }, new Date("2026-12-31")),
        null
    );
});

test("proposal projects become overdue only after the 20-day deadline", () => {
    const project = {
        status: "Working on Proposal",
        startDate: "2026-11-01",
    };

    assert.equal(getOverdueInfo(project, new Date("2026-11-21T12:00:00Z")), null);
    assert.deepEqual(getOverdueInfo(project, new Date("2026-11-22T12:00:00Z")), {
        baseDate: "2026-11-01",
        deadline: "2026-11-21",
        overdueDays: 1,
    });
});
