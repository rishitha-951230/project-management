import { ACTIVE_STATUSES, ASSIGNEE_OPTIONS } from "./project-options.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function dateOnly(value) {
    if (!value) return null;
    if (typeof value === "string") return value.slice(0, 10);
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.toISOString().slice(0, 10);
    }
    return null;
}

function utcDay(date) {
    const [year, month, day] = date.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
}

function addDays(date, days) {
    return new Date(utcDay(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export function getOverdueInfo(project, now = new Date()) {
    if (!ACTIVE_STATUSES.includes(project.status)) return null;

    let startDate;
    let allowedDays;
    if (project.status === "Working on Scope Understanding") {
        startDate = project.startDate;
        allowedDays = 10;
    } else if (project.status === "Working on Proposal") {
        startDate = project.startDate;
        allowedDays = 20;
    } else if (project.status === "WIP by HCL") {
        startDate = project.poReceivedDate;
        allowedDays = 30;
    } else {
        return null;
    }

    const baseDate = dateOnly(startDate);
    const today = dateOnly(now);
    if (!baseDate || !today) return null;

    const deadline = addDays(baseDate, allowedDays);
    const overdueDays = Math.floor((utcDay(today) - utcDay(deadline)) / DAY_MS);
    if (overdueDays <= 0) return null;

    return { baseDate, deadline, overdueDays };
}

export function resolveAssignee(user) {
    if (!user) return null;

    const candidates = [user.name, user.email?.split("@")[0]]
        .filter(Boolean)
        .map((value) => value.toLocaleLowerCase().replace(/[^a-z0-9]/g, ""));

    return ASSIGNEE_OPTIONS.find((assignee) => {
        const key = assignee.toLocaleLowerCase();
        return candidates.some((candidate) => candidate.includes(key));
    }) || null;
}

export function getDateOnly(value) {
    return dateOnly(value);
}
