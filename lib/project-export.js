import * as XLSX from "@e965/xlsx";
import { getDateOnly } from "./project-tracking.js";

export const PROJECT_EXPORT_HEADERS = [
    "Project Number",
    "Project Name",
    "Project Description",
    "Location",
    "Project Start Date",
    "Proposal Submission Date",
    "Project Status",
    "Sub-Status",
    "Pending With",
    "Assignee",
    "PO Received Date",
    "Invoicing Status",
    "Latest Remark",
];

export function createProjectWorkbook(projects) {
    const rows = [
        PROJECT_EXPORT_HEADERS,
        ...projects.map((project) => [
            project.projectNumber || "",
            project.name,
            project.description,
            project.location,
            getDateOnly(project.startDate) || "",
            getDateOnly(project.proposalSubmissionDate) || "",
            project.status,
            (project.subStatuses || []).join(", "),
            project.pendingWith,
            project.assignee,
            getDateOnly(project.poReceivedDate) || "",
            project.invoicing == null ? "" : project.invoicing ? "Yes" : "No",
            project.remark,
        ]),
    ];
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    worksheet["!cols"] = [18, 30, 45, 20, 20, 24, 32, 36, 22, 18, 20, 20, 45].map((wch) => ({ wch }));
    worksheet["!autofilter"] = { ref: worksheet["!ref"] };
    XLSX.utils.book_append_sheet(workbook, worksheet, "Projects");
    return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}
