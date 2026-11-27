import { ACTIVE_STATUSES } from "./project-options.js";
import { getOverdueInfo } from "./project-tracking.js";

function getSearchableValues(value, key = "") {
    if (value == null) return [];
    if (Array.isArray(value)) {
        return value.flatMap((item) => getSearchableValues(item, key));
    }
    if (typeof value === "object") {
        return Object.entries(value).flatMap(([childKey, childValue]) =>
            getSearchableValues(childValue, childKey)
        );
    }
    if (typeof value === "boolean") {
        return [
            String(value),
            value ? "yes" : "no",
            ...(key === "invoicing" ? ["invoice", "invoicing", value ? "invoiced" : "not invoiced"] : []),
        ];
    }

    const searchableValues = [String(value)];
    if (/date|createdAt|updatedAt/i.test(key)) {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
            searchableValues.push(
                date.toISOString().slice(0, 10),
                new Intl.DateTimeFormat("en", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                }).format(date)
            );
        }
    }
    return searchableValues;
}

export function filterProjects(
    projects,
    { view = "active", filters = {}, search = "", myTasks = false, currentAssignee = null }
) {
    const searchTerm = search.trim().toLocaleLowerCase();

    return projects.filter((project) => {
        if (myTasks && (!currentAssignee || project.assignee !== currentAssignee)) return false;
        if (view === "completed" && project.status !== "Closed Complete") return false;
        if (view === "incomplete" && project.status !== "Closed Incomplete") return false;
        if ((view === "active" || myTasks) && !ACTIVE_STATUSES.includes(project.status)) return false;

        if (filters.status && project.status !== filters.status) return false;
        if (filters.subStatus && !(project.subStatuses || []).includes(filters.subStatus)) return false;
        if (filters.location && project.location !== filters.location) return false;
        if (filters.pendingWith && project.pendingWith !== filters.pendingWith) return false;
        if (filters.assignee && project.assignee !== filters.assignee) return false;
        if (filters.invoicing === "yes" && (project.status !== "Closed Complete" || project.invoicing !== true)) return false;
        if (filters.invoicing === "no" && (project.status !== "Closed Complete" || project.invoicing !== false)) return false;
        if (filters.overdue && !getOverdueInfo(project)) return false;

        if (searchTerm) {
            const searchable = getSearchableValues(project).join(" ").toLocaleLowerCase();
            if (!searchable.includes(searchTerm)) return false;
        }
        return true;
    });
}
