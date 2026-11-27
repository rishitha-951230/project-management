import assert from "node:assert/strict";
import test from "node:test";
import * as XLSX from "@e965/xlsx";
import { parseProjectWorkbook } from "./project-import.js";
import { getProjectNumberKey } from "./project-data.js";

function makeWorkbook(rows, bookType = "xlsx") {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), "Projects");
    return XLSX.write(workbook, { type: "buffer", bookType });
}

test("Excel import maps supported headers, preserves descriptions, and parses dates", () => {
    const buffer = makeWorkbook([
        ["Project Number", "Project Description", "Location", "Created Date", "Proposal Submission Date", "PO Received Date", "Task Status", "Task Pending With", "Remarks"],
        ["SCTASK0892288", "Fiber installation - Secunda Plant", "Secunda", "18-Oct-23", "29-Nov-23", "31-Jan-24", "Closed", "HCL", "Closed complete"],
        ["SCTASK0002", "Open project", "Sasolburg", "2024-02-01", "", "", "In Progress", "Unknown Org", "Need status review"],
    ]);

    const [closed, active] = parseProjectWorkbook(buffer);
    assert.equal(closed.name, "SCTASK0892288");
    assert.equal(closed.description, "Fiber installation - Secunda Plant");
    assert.equal(closed.startDate, "2023-10-18");
    assert.equal(closed.proposalSubmissionDate, "2023-11-29");
    assert.equal(closed.poReceivedDate, "2024-01-31");
    assert.equal(closed.status, "Closed Complete");
    assert.equal(closed.pendingWith, "HCL");
    assert.equal(active.status, "");
    assert.equal(active.pendingWith, "");
});

test("Excel import does not guess whether an unspecified closed project is complete", () => {
    const buffer = makeWorkbook([
        ["Project Number", "Project Description", "Location", "Task Status"],
        ["SCTASK0003", "Description", "Secunda", "Closed"],
    ]);
    assert.equal(parseProjectWorkbook(buffer)[0].status, "");
});

test("Excel import also reads legacy .xls workbooks", () => {
    const buffer = makeWorkbook([
        ["Project Number", "Project Description", "Location"],
        ["SCTASK0004", "Legacy workbook project", "Secunda"],
    ], "xls");
    assert.equal(parseProjectWorkbook(buffer)[0].projectNumber, "SCTASK0004");
});

test("project number comparison is case-insensitive", () => {
    assert.equal(getProjectNumberKey(" sctask0892288 "), "SCTASK0892288");
    assert.equal(getProjectNumberKey(""), null);
});
