"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProjectEditorDialog from "./ProjectEditorDialog";
import { getOverdueInfo } from "../../lib/project-tracking";
import { ACTIVE_STATUSES, PENDING_WITH_OPTIONS } from "../../lib/project-options";

function queryLink(values) {
    return `/projects?${new URLSearchParams(values).toString()}`;
}

function MetricCard({ label, value, href, detail }) {
    return (
        <Link href={href} className="rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm text-zinc-500">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
            {detail && <p className="mt-1 text-xs text-zinc-500">{detail}</p>}
        </Link>
    );
}

export default function DashboardOverview() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);

    const loadProjects = useCallback(async () => {
        const response = await fetch("/api/projects", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not load projects.");
        setProjects(result);
    }, []);

    useEffect(() => {
        loadProjects()
            .catch((cause) => setError(cause.message))
            .finally(() => setLoading(false));
    }, [loadProjects]);

    const activeProjects = useMemo(
        () => projects.filter((project) => ACTIVE_STATUSES.includes(project.status)),
        [projects]
    );
    const locations = useMemo(() => {
        const counts = new Map();
        projects.forEach((project) => counts.set(project.location, (counts.get(project.location) || 0) + 1));
        return [...counts.entries()].sort(([first], [second]) => first.localeCompare(second));
    }, [projects]);
    const overdueProjects = useMemo(
        () => activeProjects
            .map((project) => ({ project, overdue: getOverdueInfo(project) }))
            .filter((entry) => entry.overdue)
            .sort((first, second) => second.overdue.overdueDays - first.overdue.overdueDays),
        [activeProjects]
    );

    return (
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Project overview</p>
                    <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">Dashboard</h1>
                    <p className="mt-2 text-sm text-zinc-500">A live view of project progress, ownership, and upcoming attention.</p>
                </div>
                <button onClick={() => setEditing(true)} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                    New Project
                </button>
            </div>

            {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}

            <section aria-label="Project totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard label="Total Projects" value={loading ? "—" : projects.length} href={queryLink({ view: "all" })} detail="All tracked projects" />
                <MetricCard label="Active Projects" value={loading ? "—" : activeProjects.length} href={queryLink({ view: "active" })} detail="Projects in progress" />
                <MetricCard label="Closed Complete" value={loading ? "—" : projects.filter((project) => project.status === "Closed Complete").length} href={queryLink({ view: "completed" })} />
                <MetricCard label="Closed Incomplete" value={loading ? "—" : projects.filter((project) => project.status === "Closed Incomplete").length} href={queryLink({ view: "incomplete" })} />
            </section>

            <section className="mt-8">
                <div className="mb-4">
                    <h2 className="text-lg font-semibold">Pending With</h2>
                    <p className="text-sm text-zinc-500">Active projects grouped by the organization responsible for the next action.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {PENDING_WITH_OPTIONS.map((organization) => {
                        const count = activeProjects.filter((project) => project.pendingWith === organization).length;
                        return (
                            <MetricCard
                                key={organization}
                                label={`Pending with ${organization}`}
                                value={loading ? "—" : count}
                                href={queryLink({ view: "active", pendingWith: organization })}
                            />
                        );
                    })}
                </div>
            </section>

            <section className="mt-8 grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Projects by Location</h2>
                            <p className="text-sm text-zinc-500">Project distribution</p>
                        </div>
                        <Link href={queryLink({ view: "active" })} className="text-sm text-blue-600 hover:underline">View all</Link>
                    </div>
                    {loading ? <p className="text-sm text-zinc-500">Loading locations...</p> : locations.length === 0 ? (
                        <p className="text-sm text-zinc-500">No active projects to show.</p>
                    ) : (
                        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                            {locations.map(([location, count]) => (
                                <Link
                                    key={location}
                                    href={queryLink({ view: "all", location })}
                                    className="flex items-center justify-between py-3 text-sm hover:text-blue-700 dark:hover:text-blue-300"
                                >
                                    <span>{location}</span>
                                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs dark:bg-zinc-800">{count}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Overdue Projects</h2>
                            <p className="text-sm text-zinc-500">Active projects past their stage deadline</p>
                        </div>
                        <Link href={queryLink({ view: "active", overdue: "true" })} className="text-sm text-blue-600 hover:underline">View all</Link>
                    </div>
                    {loading ? <p className="text-sm text-zinc-500">Checking deadlines...</p> : overdueProjects.length === 0 ? (
                        <p className="text-sm text-zinc-500">No overdue projects.</p>
                    ) : (
                        <div className="space-y-3">
                            {overdueProjects.slice(0, 5).map(({ project, overdue }) => (
                                <Link key={project.id} href={`/projects/${project.id}`} className="flex items-center justify-between gap-3 text-sm">
                                    <span className="truncate font-medium hover:text-blue-700 dark:hover:text-blue-300">{project.name}</span>
                                    <span className="shrink-0 text-red-700 dark:text-red-300">{overdue.overdueDays} days</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {editing && (
                <ProjectEditorDialog
                    project={null}
                    onClose={() => setEditing(false)}
                    onSaved={loadProjects}
                />
            )}
        </main>
    );
}
