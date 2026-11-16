"use client";

import { useState } from "react";
import Link from "next/link";
import ProjectCard from "./ProjectCard";
import ProjectEditorDialog from "./ProjectEditorDialog";

export default function ProjectDetails({ project: initialProject }) {
    const [project, setProject] = useState(initialProject);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");

    async function refreshProject() {
        try {
            const response = await fetch("/api/projects", { cache: "no-store" });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Could not reload project.");
            const updated = result.find((item) => item.id === project.id);
            if (!updated) throw new Error("The project no longer exists.");
            setProject(updated);
        } catch (cause) {
            setError(cause.message);
            throw cause;
        }
    }

    return (
        <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <Link href="/projects?view=all" className="text-sm text-blue-600 hover:underline">← All projects</Link>
                <button onClick={() => setEditing(true)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Edit Project</button>
            </div>
            {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <ProjectCard project={project} />
            <section className="mt-5 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Project Description</h2>
                <p className="mt-2 whitespace-pre-wrap text-sm">{project.description || "No description provided."}</p>
            </section>
            {editing && (
                <ProjectEditorDialog
                    project={project}
                    onClose={() => setEditing(false)}
                    onSaved={refreshProject}
                />
            )}
        </main>
    );
}
