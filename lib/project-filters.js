import { ACTIVE_STATUSES } from "./project-options.js";
import { getOverdueInfo } from "./project-tracking.js";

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
        if (filters.location && project.location !== filters.location) return false;
        if (filters.pendingWith && project.pendingWith !== filters.pendingWith) return false;
        if (filters.assignee && project.assignee !== filters.assignee) return false;
        if (filters.overdue && !getOverdueInfo(project)) return false;

        if (searchTerm) {
            const searchable = [
                project.name,
                project.location,
                project.description,
                project.pendingWith,
                project.assignee,
                project.status,
                ...(project.subStatuses || []),
                project.remark,
            ].join(" ").toLocaleLowerCase();
            if (!searchable.includes(searchTerm)) return false;
        }
        return true;
    });
}
