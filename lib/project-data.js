import {
    ASSIGNEE_OPTIONS,
    normalizeSubstatuses,
    PENDING_WITH_OPTIONS,
    PROJECT_STATUSES,
    STATUS_SUBSTATUSES,
} from "./project-options.js";

function isDateOnly(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateProjectInput(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
        return "Invalid project data.";
    }

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const location = typeof input.location === "string" ? input.location.trim() : "";
    if (!name || name.length > 200) return "Project name is required and must be under 200 characters.";
    if (!location || location.length > 200) return "Location is required and must be under 200 characters.";
    if (!PROJECT_STATUSES.includes(input.status)) return "Select a valid project status.";
    if (!ASSIGNEE_OPTIONS.includes(input.assignee)) return "Select a valid assignee.";
    if (!isDateOnly(input.startDate)) return "Select a valid project start date.";
    if (input.poReceivedDate && !isDateOnly(input.poReceivedDate)) {
        return "Select a valid PO received date.";
    }

    const validSubstatuses = STATUS_SUBSTATUSES[input.status];
    if (
        !Array.isArray(input.subStatuses) ||
        normalizeSubstatuses(input.subStatuses).some((item) => !validSubstatuses.includes(item)) ||
        new Set(normalizeSubstatuses(input.subStatuses)).size !== input.subStatuses.length
    ) {
        return "Select valid sub-status steps for this project status.";
    }
    if (input.status === "Closed Complete" && typeof input.invoicing !== "boolean") {
        return "Choose whether the project has been invoiced.";
    }
    if (
        input.status !== "Pending for Proposal Sign-Off" &&
        !PENDING_WITH_OPTIONS.includes(input.pendingWith)
    ) {
        return "Select a valid pending-with organization.";
    }

    return null;
}

export function toProjectData(input, userId) {
    return {
        name: input.name.trim(),
        location: input.location.trim(),
        description: typeof input.description === "string" ? input.description.trim() : "",
        status: input.status,
        subStatuses: normalizeSubstatuses(input.subStatuses),
        pendingWith: input.status === "Pending for Proposal Sign-Off" ? "Sasol" : input.pendingWith,
        assignee: input.assignee,
        remark: typeof input.remark === "string" ? input.remark.trim() : "",
        invoicing: input.status === "Closed Complete" ? input.invoicing : null,
        startDate: new Date(`${input.startDate}T00:00:00.000Z`),
        poReceivedDate: input.poReceivedDate
            ? new Date(`${input.poReceivedDate}T00:00:00.000Z`)
            : null,
        ...(userId ? { createdBy: userId } : {}),
    };
}
