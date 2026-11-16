"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ASSIGNEE_OPTIONS, ACTIVE_STATUSES } from "../../lib/project-options";
import { getOverdueInfo } from "../../lib/project-tracking";

export default function TeamOverview() {
    const [projects, setProjects] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/projects", { cache: "no-store" })
            .then(async (response) => {
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || "Could not load team projects.");
                setProjects(result);
            })
            .catch((cause) => setError(cause.message))
            .finally(() => setLoading(false));
    }, []);

    return (
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
            <div className="mb-7">
                <p className="text-sm text-zinc-500">Project ownership</p>
                <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Team</h1>
                <p className="mt-2 text-sm text-zinc-500">Workload and active project assignments for the project team.</p>
            </div>
            {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {loading ? <p className="py-12 text-center text-sm text-zinc-500">Loading team...</p> : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {ASSIGNEE_OPTIONS.map((assignee) => {
                        const assigned = projects.filter((project) => project.assignee === assignee);
                        const active = assigned.filter((project) => ACTIVE_STATUSES.includes(project.status));
                        const overdue = active.filter((project) => getOverdueInfo(project));
                        return (
                            <Link
                                key={assignee}
                                href={`/projects?view=active&assignee=${encodeURIComponent(assignee)}`}
                                className="rounded-xl border border-zinc-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                            >
                                <h2 className="font-semibold">{assignee}</h2>
                                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                                    <div><p className="text-2xl font-semibold">{assigned.length}</p><p className="text-xs text-zinc-500">All</p></div>
                                    <div><p className="text-2xl font-semibold">{active.length}</p><p className="text-xs text-zinc-500">Active</p></div>
                                    <div><p className="text-2xl font-semibold text-red-700 dark:text-red-300">{overdue.length}</p><p className="text-xs text-zinc-500">Overdue</p></div>
                                </div>
                                <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                                    {assigned.length === 0 ? <p className="text-sm text-zinc-500">No assigned projects</p> : (
                                        <ul className="space-y-2">
                                            {assigned.slice(0, 3).map((project) => (
                                                <li key={project.id} className="truncate text-sm text-zinc-600 dark:text-zinc-300">
                                                    {project.name} <span className="text-zinc-400">· {project.status}</span>
                                                </li>
                                            ))}
                                            {assigned.length > 3 && <li className="text-xs text-zinc-500">+{assigned.length - 3} more</li>}
                                        </ul>
                                    )}
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </main>
    );
}
