import * as XLSX from "@e965/xlsx";
import {
    ASSIGNEE_OPTIONS,
    PENDING_WITH_OPTIONS,
    PROJECT_STATUSES,
} from "./project-options.js";

const HEADER_ALIASES = {
    projectNumber: ["projectnumber", "servicenowticketnumber", "servicenowreference", "ticketnumber", "tasknumber"],
    description: ["projectdescription", "description"],
    location: ["location"],
    startDate: ["createddate", "projectstartdate", "startdate"],
    proposalSubmissionDate: ["proposalsubmissiondate"],
    poReceivedDate: ["poreceiveddate"],
    sourceStatus: ["taskstatus", "projectstatus", "status"],
    sourcePendingWith: ["taskpendingwith", "pendingwith"],
    assignee: ["assignee", "assignedto"],
    remark: ["remarks", "remark", "latestremark"],
};

function normalizeHeader(value) {
    return String(value ?? "").toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

function getCell(row, columns, key) {
    const index = columns[key];
    return index === undefined ? "" : row[index] ?? "";
}

function cellText(value) {
    return value == null ? "" : String(value).trim();
}

function toDateOnly(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.toISOString().slice(0, 10);
    }

    if (typeof value === "number") {
        const parts = XLSX.SSF.parse_date_code(value);
        if (!parts) return "";
        const date = new Date(Date.UTC(parts.y, parts.m - 1, parts.d));
        return date.toISOString().slice(0, 10);
    }

    const text = cellText(value);
    if (!text) return "";
    if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);

    const excelDate = text.match(/^(\d{1,2})[-\s/]([a-z]{3})[-\s/](\d{2,4})$/i);
    if (excelDate) {
        const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
        const month = months.indexOf(excelDate[2].toLocaleLowerCase());
        let year = Number(excelDate[3]);
        if (year < 100) year += year < 50 ? 2000 : 1900;
        if (month < 0) return "";
        const date = new Date(Date.UTC(year, month, Number(excelDate[1])));
        return date.getUTCMonth() === month && date.getUTCDate() === Number(excelDate[1])
            ? date.toISOString().slice(0, 10)
            : "";
    }

    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function mapStatus(value, remark) {
    const status = cellText(value);
    const exact = PROJECT_STATUSES.find((option) => option.toLocaleLowerCase() === status.toLocaleLowerCase());
    if (exact) return exact;

    if (status.toLocaleLowerCase() === "closed") {
        const note = remark.toLocaleLowerCase();
        if (note.includes("incomplete")) return "Closed Incomplete";
        if (note.includes("complete")) return "Closed Complete";
    }
    return "";
}

function mapOption(value, options) {
    const text = cellText(value);
    return options.find((option) => option.toLocaleLowerCase() === text.toLocaleLowerCase()) || "";
}

export function parseProjectWorkbook(buffer) {
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) throw new Error("The workbook does not contain a worksheet.");

    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
        header: 1,
        defval: "",
        raw: true,
        blankrows: false,
    });
    const headerRowIndex = rows.findIndex((row) =>
        row.some((value) => Object.values(HEADER_ALIASES).flat().includes(normalizeHeader(value)))
    );
    if (headerRowIndex < 0) {
        throw new Error("No recognized project columns were found in the first worksheet.");
    }

    const headers = rows[headerRowIndex].map(normalizeHeader);
    const columns = {};
    for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
        const index = headers.findIndex((header) => aliases.includes(header));
        if (index >= 0) columns[field] = index;
    }

    if (columns.projectNumber === undefined || columns.description === undefined || columns.location === undefined) {
        throw new Error("The worksheet must include Project Number, Project Description, and Location columns.");
    }

    return rows.slice(headerRowIndex + 1)
        .map((row, index) => {
            const projectNumber = cellText(getCell(row, columns, "projectNumber"));
            const description = cellText(getCell(row, columns, "description"));
            const remark = cellText(getCell(row, columns, "remark"));
            const rawStatus = getCell(row, columns, "sourceStatus");
            const rawPendingWith = cellText(getCell(row, columns, "sourcePendingWith"));
            return {
                rowNumber: headerRowIndex + index + 2,
                projectNumber,
                name: projectNumber || description.slice(0, 200),
                description,
                location: cellText(getCell(row, columns, "location")),
                startDate: toDateOnly(getCell(row, columns, "startDate")),
                proposalSubmissionDate: toDateOnly(getCell(row, columns, "proposalSubmissionDate")),
                poReceivedDate: toDateOnly(getCell(row, columns, "poReceivedDate")),
                status: mapStatus(rawStatus, remark),
                subStatuses: [],
                pendingWith: mapOption(rawPendingWith, PENDING_WITH_OPTIONS),
                assignee: mapOption(getCell(row, columns, "assignee"), ASSIGNEE_OPTIONS),
                invoicing: null,
                remark,
                sourceStatus: cellText(rawStatus),
                sourcePendingWith: rawPendingWith,
            };
        })
        .filter((project) => Object.values(project).some((value) =>
            Array.isArray(value) ? value.length > 0 : value !== "" && value != null
        ));
}

