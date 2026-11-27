import assert from "node:assert/strict";
import test from "node:test";
import { filterProjects } from "./project-filters.js";

const projects = [
    {
        id: "active",
        name: "Sasol office setup",
        location: "Johannesburg",
        description: "Network and devices",
        status: "Working on Scope Understanding",
        pendingWith: "HCL",
        assignee: "Rishitha",
        subStatuses: ["Site Walk"],
        remark: "Waiting for site access",
    },
    {
        id: "complete-no-invoice",
        name: "Westcon migration not invoiced",
        location: "Cape Town",
        status: "Closed Complete",
        pendingWith: "Westcon",
        assignee: "Chandan",
        subStatuses: [],
        remark: "",
        invoicing: false,
    },
    {
        id: "complete",
        name: "Westcon migration",
        location: "Cape Town",
        status: "Closed Complete",
        pendingWith: "Westcon",
        assignee: "Chandan",
        subStatuses: [],
        remark: "Invoiced",
        invoicing: true,
    },
    {
        id: "incomplete",
        name: "ICS pilot",
        location: "Durban",
        status: "Closed Incomplete",
        pendingWith: "ICS",
        assignee: "Thabirshan",
        subStatuses: [],
        remark: "",
        invoicing: null,
    },
];

test("project views separate active, complete, incomplete, and all records", () => {
    assert.deepEqual(filterProjects(projects, { view: "active" }).map(({ id }) => id), ["active"]);
    assert.deepEqual(
        filterProjects(projects, { view: "completed" }).map(({ id }) => id),
        ["complete-no-invoice", "complete"]
    );
    assert.deepEqual(filterProjects(projects, { view: "incomplete" }).map(({ id }) => id), ["incomplete"]);
    assert.equal(filterProjects(projects, { view: "all" }).length, 4);
});

test("filters combine and search includes remarks and sub-statuses", () => {
    const result = filterProjects(projects, {
        view: "all",
        filters: { location: "Johannesburg", pendingWith: "HCL" },
        search: "site access",
    });
    assert.deepEqual(result.map(({ id }) => id), ["active"]);

    assert.deepEqual(
        filterProjects(projects, { view: "all", search: "site walk" }).map(({ id }) => id),
        ["active"]
    );
});

test("search includes dates, booleans, and metadata from every project field", () => {
    const project = {
        ...projects[0],
        projectNumber: "SCTASK0892288",
        startDate: "2026-11-01T00:00:00.000Z",
        proposalSubmissionDate: "2026-11-03T00:00:00.000Z",
        poReceivedDate: "2026-11-05T00:00:00.000Z",
        invoicing: false,
        createdBy: "admin-user",
    };

    for (const search of ["SCTASK0892288", "2026-11-01", "Nov 5, 2026", "no", "invoice", "admin-user"]) {
        assert.deepEqual(
            filterProjects([project], { view: "all", search }).map(({ id }) => id),
            ["active"]
        );
    }
});

test("sub-status and invoicing filters combine with all other filters and search", () => {
    const result = filterProjects(projects, {
        view: "all",
        filters: {
            status: "Closed Complete",
            location: "Cape Town",
            pendingWith: "Westcon",
            assignee: "Chandan",
            invoicing: "yes",
        },
        search: "invoiced",
    });
    assert.deepEqual(result.map(({ id }) => id), ["complete"]);

    assert.deepEqual(
        filterProjects(projects, { view: "all", filters: { subStatus: "Site Walk" } }).map(({ id }) => id),
        ["active"]
    );
    assert.deepEqual(
        filterProjects(projects, { view: "all", filters: { invoicing: "no" } }).map(({ id }) => id),
        ["complete-no-invoice"]
    );
});

test("My Tasks shows only the current member's active projects", () => {
    assert.deepEqual(
        filterProjects(projects, { view: "active", myTasks: true, currentAssignee: "Chandan" }),
        []
    );
    assert.deepEqual(
        filterProjects(projects, { view: "all", myTasks: true, currentAssignee: "Rishitha" }).map(({ id }) => id),
        ["active"]
    );
});

test("overdue filters exclude projects without an active-stage deadline", () => {
    const overdueProject = { ...projects[0], startDate: "2000-01-01" };
    const oldCompletedProject = { ...projects[1], startDate: "2000-01-01" };

    assert.deepEqual(
        filterProjects([overdueProject, oldCompletedProject], {
            view: "all",
            filters: { overdue: true },
        }).map(({ id }) => id),
        ["active"]
    );
});
