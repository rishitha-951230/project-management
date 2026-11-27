import assert from "node:assert/strict";
import test from "node:test";
import * as XLSX from "@e965/xlsx";
import { createProjectWorkbook, PROJECT_EXPORT_HEADERS } from "./project-export.js";

test("Excel export writes project fields and dates with the requested headings", () => {
    const project = {
        projectNumber: "SCTASK0892288",
        name: "Fiber installation",
        description: "Long-form project details",
        location: "Secunda",
        startDate: new Date("2023-10-18T00:00:00.000Z"),
        proposalSubmissionDate: new Date("2023-11-29T00:00:00.000Z"),
        status: "Closed Complete",
        subStatuses: [],
        pendingWith: "HCL",
        assignee: "Rishitha",
        poReceivedDate: new Date("2024-01-31T00:00:00.000Z"),
        invoicing: false,
        remark: "Closed complete",
    };
    const workbook = XLSX.read(createProjectWorkbook([project]), { type: "buffer" });
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets.Projects, { header: 1 });

    assert.deepEqual(rows[0], PROJECT_EXPORT_HEADERS);
    assert.deepEqual(rows[1], [
        "SCTASK0892288",
        "Fiber installation",
        "Long-form project details",
        "Secunda",
        "2023-10-18",
        "2023-11-29",
        "Closed Complete",
        "",
        "HCL",
        "Rishitha",
        "2024-01-31",
        "No",
        "Closed complete",
    ]);
});
