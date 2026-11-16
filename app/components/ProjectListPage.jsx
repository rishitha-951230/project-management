"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProjectCard from "./ProjectCard";
import ProjectEditorDialog from "./ProjectEditorDialog";
import {
    ASSIGNEE_OPTIONS,
    PENDING_WITH_OPTIONS,
    PROJECT_STATUSES,
} from "../../lib/project-options";
import { resolveAssignee } from "../../lib/project-tracking";
import { filterProjects } from "../../lib/project-filters";

const inputClass =
    "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900";

const views = [
    ["All", "all"],
    ["Active", "active"],
    ["Completed", "completed"],
    ["Incomplete", "incomplete"],
];

export default function ProjectListPage({ initialView = "active", initialFilters = {}, user, myTasks = false }) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({
        status: initialFilters.status || "",
        location: initialFilters.location || "",
        pendingWith: initialFilters.pendingWith || "",
        assignee: initialFilters.assignee || "",
        overdue: initialFilters.overdue === "true",
    });

    const currentAssignee = resolveAssignee(user);

    useEffect(() => {
        setFilters({
            status: initialFilters.status || "",
            location: initialFilters.location || "",
            pendingWith: initialFilters.pendingWith || "",
            assignee: initialFilters.assignee || "",
            overdue: initialFilters.overdue === "true",
        });
    }, [
        initialFilters.status,
        initialFilters.location,
        initialFilters.pendingWith,
        initialFilters.assignee,
        initialFilters.overdue,
    ]);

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

    const locations = useMemo(
        () => [...new Set(projects.map((project) => project.location).filter(Boolean))].sort(),
        [projects]
    );

    const visibleProjects = useMemo(() => {
        return filterProjects(projects, {
            view: initialView,
            filters,
            search,
            myTasks,
            currentAssignee,
        });
    }, [projects, currentAssignee, myTasks, initialView, filters, search]);

    const title = myTasks
        ? "My Tasks"
        : initialView === "all" ? "All Projects"
            : initialView === "completed" ? "Completed Projects"
                : initialView === "incomplete" ? "Incomplete Projects"
                    : "Active Projects";

    return (
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Project tracking</p>
                    <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">{title}</h1>
                    {myTasks && (
                        <p className="mt-1 text-sm text-zinc-500">
                            Assigned to {currentAssignee || user?.name || "your account"}
                        </p>
                    )}
                </div>
                {!myTasks && (
                    <button onClick={() => setEditing(true)} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                        New Project
                    </button>
                )}
            </div>

            {!myTasks && (
                <nav className="mb-5 flex flex-wrap gap-2">
                    {views.map(([label, view]) => (
                        <Link
                            key={view}
                            href={`/projects?view=${view}`}
                            className={`rounded-full px-4 py-2 text-sm ${
                                initialView === view
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800"
                            }`}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
            )}

            {myTasks && !currentAssignee && (
                <p className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100">
                    Your Auth0 name or email does not match a configured team member. Ask an administrator to align your profile with an assignee name.
                </p>
            )}

            <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <label className="sm:col-span-2 lg:col-span-1">
                    <span className="sr-only">Search projects</span>
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search all project details..."
                        className={`${inputClass} w-full`}
                    />
                </label>
                <select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className={inputClass}>
                    <option value="">All statuses</option>
                    {PROJECT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
                <select aria-label="Filter by location" value={filters.location} onChange={(event) => setFilters({ ...filters, location: event.target.value })} className={inputClass}>
                    <option value="">All locations</option>
                    {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                </select>
                <select aria-label="Filter by pending organization" value={filters.pendingWith} onChange={(event) => setFilters({ ...filters, pendingWith: event.target.value })} className={inputClass}>
                    <option value="">All Pending With</option>
                    {PENDING_WITH_OPTIONS.map((organization) => <option key={organization} value={organization}>{organization}</option>)}
                </select>
                {!myTasks && (
                    <select aria-label="Filter by assignee" value={filters.assignee} onChange={(event) => setFilters({ ...filters, assignee: event.target.value })} className={inputClass}>
                        <option value="">All assignees</option>
                        {ASSIGNEE_OPTIONS.map((assignee) => <option key={assignee} value={assignee}>{assignee}</option>)}
                    </select>
                )}
            </div>
            {filters.overdue && (
                <div className="mb-5 flex items-center justify-between rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                    <span>Showing overdue active projects</span>
                    <button onClick={() => setFilters({ ...filters, overdue: false })} className="font-medium underline">Clear</button>
                </div>
            )}

            {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
            {loading ? (
                <p className="py-12 text-center text-sm text-zinc-500">Loading projects...</p>
            ) : visibleProjects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
                    <p className="font-medium">No matching projects</p>
                    <p className="mt-1 text-sm text-zinc-500">Try changing your search or filters.</p>
                </div>
            ) : (
                <>
                    <p className="mb-3 text-sm text-zinc-500">{visibleProjects.length} project{visibleProjects.length === 1 ? "" : "s"}</p>
                    <div className="grid gap-4 lg:grid-cols-2">
                        {visibleProjects.map((project) => <ProjectCard key={project.id} project={project} />)}
                    </div>
                </>
            )}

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
