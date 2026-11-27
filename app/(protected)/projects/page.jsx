import ProjectListPage from "../../components/ProjectListPage";

export default async function ProjectsPage({ searchParams }) {
    const params = await searchParams;
    const requestedView = Array.isArray(params?.view) ? params.view[0] : params?.view;
    const view = ["all", "active", "completed", "incomplete"].includes(requestedView)
        ? requestedView
        : "active";

    return (
        <ProjectListPage
            initialView={view}
            initialFilters={{
                status: Array.isArray(params?.status) ? params.status[0] : params?.status || "",
                subStatus: Array.isArray(params?.subStatus) ? params.subStatus[0] : params?.subStatus || "",
                location: Array.isArray(params?.location) ? params.location[0] : params?.location || "",
                pendingWith: Array.isArray(params?.pendingWith) ? params.pendingWith[0] : params?.pendingWith || "",
                assignee: Array.isArray(params?.assignee) ? params.assignee[0] : params?.assignee || "",
                invoicing: Array.isArray(params?.invoicing) ? params.invoicing[0] : params?.invoicing || "",
                overdue: Array.isArray(params?.overdue) ? params.overdue[0] : params?.overdue || "",
            }}
        />
    );
}
