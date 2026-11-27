import Link from "next/link";
import { getDateOnly, getOverdueInfo } from "../../lib/project-tracking";

function formatDate(value) {
    const date = getDateOnly(value);
    if (!date) return "Not set";
    return new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00.000Z`));
}

export default function ProjectCard({ project }) {
    const overdue = getOverdueInfo(project);

    return (
        <Link
            href={`/projects/${project.id}`}
            className="block rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-800"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="truncate font-semibold">{project.name}</h3>
                    {project.projectNumber && (
                        <p className="mt-1 text-xs text-zinc-500">Project Number: {project.projectNumber}</p>
                    )}
                    <p className="mt-1 text-sm text-zinc-500">{project.location}</p>
                </div>
                {overdue && (
                    <span className="shrink-0 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-200">
                        {overdue.overdueDays}d overdue
                    </span>
                )}
            </div>

            <p className="mt-4 text-sm font-medium text-blue-700 dark:text-blue-300">{project.status}</p>
            {project.subStatuses?.length > 0 && (
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                    Steps: {project.subStatuses.join(", ")}
                </p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <p><span className="text-zinc-500">Pending with:</span> {project.pendingWith}</p>
                <p><span className="text-zinc-500">Assignee:</span> {project.assignee}</p>
                <p><span className="text-zinc-500">Started:</span> {formatDate(project.startDate)}</p>
                <p><span className="text-zinc-500">Proposal submission:</span> {formatDate(project.proposalSubmissionDate)}</p>
                {project.status === "WIP by HCL" && project.poReceivedDate && (
                    <p><span className="text-zinc-500">PO received:</span> {formatDate(project.poReceivedDate)}</p>
                )}
                {project.status === "Closed Complete" && (
                    <p><span className="text-zinc-500">Invoiced:</span> {project.invoicing ? "Yes" : "No"}</p>
                )}
                {overdue && (
                    <p><span className="text-zinc-500">Deadline:</span> {formatDate(overdue.deadline)}</p>
                )}
            </div>
            <p className="mt-4 border-t border-zinc-100 pt-3 text-sm dark:border-zinc-800">
                <span className="font-medium">Latest remark:</span>{" "}
                {project.remark || <span className="text-zinc-400">No update yet</span>}
            </p>
        </Link>
    );
}
