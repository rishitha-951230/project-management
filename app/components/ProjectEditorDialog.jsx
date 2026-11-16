"use client";

import { useState } from "react";
import ProjectForm from "./ProjectForm";

export default function ProjectEditorDialog({ project, onClose, onSaved }) {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function save(form) {
        setSaving(true);
        setError("");
        try {
            const response = await fetch("/api/projects", {
                method: project?.id ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(project?.id ? { ...form, id: project.id } : form),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Could not save project.");
            await onSaved(result);
            window.dispatchEvent(new Event("projects-updated"));
            onClose();
        } catch (cause) {
            setError(cause.message || "Could not save project.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <section className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-950">
                <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">{project ? "Edit Project" : "Create New Project"}</h2>
                        <p className="mt-1 text-sm text-zinc-500">Track the project stage, ownership, dates, and latest update.</p>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg px-2 py-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">✕</button>
                </div>
                {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
                <ProjectForm project={project} onSave={save} onCancel={onClose} saving={saving} />
            </section>
        </div>
    );
}
