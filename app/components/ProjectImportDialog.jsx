"use client";

import { useMemo, useState } from "react";
import {
    ASSIGNEE_OPTIONS,
    PENDING_WITH_OPTIONS,
    PROJECT_STATUSES,
    STATUS_SUBSTATUSES,
} from "../../lib/project-options";
import { readJsonResponse } from "../../lib/api-response";

const inputClass =
    "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900";

function rowErrors(project) {
    const errors = [];
    if (!project.projectNumber?.trim()) errors.push("Project number is required.");
    else if (project.projectNumber.trim().length > 100) errors.push("Project number must be under 100 characters.");
    if (!project.name?.trim()) errors.push("Project name is required.");
    else if (project.name.trim().length > 200) errors.push("Project name must be under 200 characters.");
    if (!project.location?.trim()) errors.push("Location is required.");
    else if (project.location.trim().length > 200) errors.push("Location must be under 200 characters.");
    if (!isDateOnly(project.startDate)) {
        errors.push("A valid project start date is required.");
    }
    if (project.proposalSubmissionDate && !isDateOnly(project.proposalSubmissionDate)) {
        errors.push("Proposal submission date is invalid.");
    }
    if (project.poReceivedDate && !isDateOnly(project.poReceivedDate)) {
        errors.push("PO received date is invalid.");
    }
    if (!PROJECT_STATUSES.includes(project.status)) errors.push("Select a project status.");
    const allowedSubstatuses = STATUS_SUBSTATUSES[project.status] || [];
    if (project.subStatuses.some((status) => !allowedSubstatuses.includes(status))) {
        errors.push("Remove sub-statuses that do not match the selected project status.");
    }
    if (project.status !== "Pending for Proposal Sign-Off" && !PENDING_WITH_OPTIONS.includes(project.pendingWith)) {
        errors.push("Select a valid Pending With value.");
    }
    if (!ASSIGNEE_OPTIONS.includes(project.assignee)) errors.push("Select an assignee.");
    if (project.status === "Closed Complete" && typeof project.invoicing !== "boolean") {
        errors.push("Choose an invoicing status for completed projects.");
    }
    return errors;
}

function normalizeProjectNumber(value) {
    return (value || "").trim().toLocaleUpperCase();
}

function isDateOnly(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default function ProjectImportDialog({ onClose, onImported }) {
    const [rows, setRows] = useState([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const rowStates = useMemo(() => {
        const firstIndexes = new Map();
        return rows.map((row, index) => {
            const key = normalizeProjectNumber(row.projectNumber);
            const duplicateInFile = Boolean(key && firstIndexes.has(key));
            if (key && !firstIndexes.has(key)) firstIndexes.set(key, index);
            const duplicateExisting =
                row.duplicateExisting &&
                normalizeProjectNumber(row.projectNumber) === normalizeProjectNumber(row.originalProjectNumber);
            return {
                row,
                errors: rowErrors(row),
                duplicateInFile,
                duplicateExisting,
            };
        });
    }, [rows]);

    const invalidCount = rowStates.filter(({ errors, duplicateInFile, duplicateExisting }) =>
        errors.length > 0 || duplicateInFile || duplicateExisting
    ).length;

    function updateRow(rowNumber, field, value) {
        setRows((current) => current.map((row) => {
            if (row.rowNumber !== rowNumber) return row;
            if (field !== "status") return { ...row, [field]: value };
            const allowed = STATUS_SUBSTATUSES[value] || [];
            return {
                ...row,
                status: value,
                subStatuses: row.subStatuses.filter((status) => allowed.includes(status)),
                pendingWith: value === "Pending for Proposal Sign-Off" ? "Sasol" : row.pendingWith,
            };
        }));
    }

    async function readWorkbook(file) {
        setError("");
        setSuccess("");
        setRows([]);
        if (!file) return;

        setBusy(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            const response = await fetch("/api/projects/import/preview", { method: "POST", body: formData });
            const result = await readJsonResponse(response, "Excel preview");
            if (!response.ok) throw new Error(result.error || "Could not read the workbook.");
            setRows(result.rows.map((row) => ({ ...row, originalProjectNumber: row.projectNumber })));
        } catch (cause) {
            setError(cause.message || "Could not read the workbook.");
        } finally {
            setBusy(false);
        }
    }

    async function importRows() {
        setBusy(true);
        setError("");
        try {
            const projects = rows.map((row) => {
                const project = { ...row };
                delete project.rowNumber;
                delete project.sourceStatus;
                delete project.sourcePendingWith;
                delete project.duplicateExisting;
                delete project.duplicateInFile;
                delete project.originalProjectNumber;
                return project;
            });
            const response = await fetch("/api/projects/import", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ projects }),
            });
            const result = await readJsonResponse(response, "Project import");
            if (!response.ok) throw new Error(result.error || "Could not import projects.");
            await onImported();
            window.dispatchEvent(new Event("projects-updated"));
            setSuccess(`Imported ${result.created} project${result.created === 1 ? "" : "s"}. Skipped ${result.skipped} duplicate${result.skipped === 1 ? "" : "s"}.`);
            setRows([]);
        } catch (cause) {
            setError(cause.message || "Could not import projects.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <section className="my-auto max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-zinc-950">
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">Import Projects from Excel</h2>
                        <p className="mt-1 text-sm text-zinc-500">Upload .xlsx or .xls, review each row, and resolve missing or unmatched values before saving.</p>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-lg px-2 py-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">✕</button>
                </div>

                <label className="block rounded-lg border border-dashed border-zinc-300 p-4 text-sm dark:border-zinc-700">
                    <span className="font-medium">Choose Excel file</span>
                    <input
                        type="file"
                        accept=".xlsx,.xls"
                        disabled={busy}
                        onChange={(event) => readWorkbook(event.target.files?.[0])}
                        className="mt-2 block w-full text-sm"
                    />
                    <span className="mt-2 block text-xs text-zinc-500">Maximum 10 MB and 500 project rows. The first worksheet is used.</span>
                </label>

                {busy && <p className="mt-4 text-sm text-zinc-500">Processing...</p>}
                {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p>}
                {success && <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200">{success}</p>}

                {rows.length > 0 && (
                    <>
                        <div className="my-4 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-zinc-600 dark:text-zinc-300">
                                Review {rows.length} row{rows.length === 1 ? "" : "s"}. {invalidCount} need attention.
                            </p>
                        </div>
                        <div className="space-y-4">
                            {rowStates.map(({ row, errors, duplicateInFile, duplicateExisting }) => {
                                const substatuses = STATUS_SUBSTATUSES[row.status] || [];
                                return (
                                    <article key={row.rowNumber} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                                        <div className="mb-3 flex items-center justify-between gap-3">
                                            <h3 className="font-semibold">Worksheet row {row.rowNumber}</h3>
                                            <button type="button" onClick={() => setRows((current) => current.filter((item) => item.rowNumber !== row.rowNumber))} className="text-sm text-red-600 hover:underline">Remove row</button>
                                        </div>
                                        {(duplicateInFile || duplicateExisting) && (
                                            <p className="mb-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                                                {duplicateInFile ? "This project number appears more than once in the workbook. " : ""}
                                                {duplicateExisting ? "A project with this number already exists." : ""}
                                            </p>
                                        )}
                                        {errors.length > 0 && (
                                            <ul className="mb-3 list-inside list-disc text-sm text-red-700 dark:text-red-300">
                                                {errors.map((message) => <li key={message}>{message}</li>)}
                                            </ul>
                                        )}
                                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                            <label className="text-xs font-medium">Project Number
                                                <input className={inputClass} value={row.projectNumber} onChange={(event) => updateRow(row.rowNumber, "projectNumber", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium">Project Name
                                                <input className={inputClass} value={row.name} onChange={(event) => updateRow(row.rowNumber, "name", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium">Location
                                                <input className={inputClass} value={row.location} onChange={(event) => updateRow(row.rowNumber, "location", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium">Project Start Date
                                                <input type="date" className={inputClass} value={row.startDate} onChange={(event) => updateRow(row.rowNumber, "startDate", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium">Proposal Submission Date
                                                <input type="date" className={inputClass} value={row.proposalSubmissionDate} onChange={(event) => updateRow(row.rowNumber, "proposalSubmissionDate", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium">PO Received Date
                                                <input type="date" className={inputClass} value={row.poReceivedDate} onChange={(event) => updateRow(row.rowNumber, "poReceivedDate", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium">Project Status
                                                <select className={inputClass} value={row.status} onChange={(event) => updateRow(row.rowNumber, "status", event.target.value)}>
                                                    <option value="">Select or map status ({row.sourceStatus || "empty"})</option>
                                                    {PROJECT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                                                </select>
                                            </label>
                                            <label className="text-xs font-medium">Pending With
                                                <select className={inputClass} value={row.pendingWith} onChange={(event) => updateRow(row.rowNumber, "pendingWith", event.target.value)}>
                                                    <option value="">Select or map ({row.sourcePendingWith || "empty"})</option>
                                                    {PENDING_WITH_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                                                </select>
                                            </label>
                                            <label className="text-xs font-medium">Assignee
                                                <select className={inputClass} value={row.assignee} onChange={(event) => updateRow(row.rowNumber, "assignee", event.target.value)}>
                                                    <option value="">Select assignee</option>
                                                    {ASSIGNEE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                                                </select>
                                            </label>
                                            <label className="text-xs font-medium">Invoicing
                                                <select className={inputClass} value={row.invoicing == null ? "" : String(row.invoicing)} onChange={(event) => updateRow(row.rowNumber, "invoicing", event.target.value === "" ? null : event.target.value === "true")}>
                                                    <option value="">Not provided</option>
                                                    <option value="true">Yes</option>
                                                    <option value="false">No</option>
                                                </select>
                                            </label>
                                            {substatuses.length > 0 && (
                                                <fieldset className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700 sm:col-span-2 lg:col-span-3">
                                                    <legend className="px-1 text-xs font-medium">Sub-Status</legend>
                                                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                                                        {substatuses.map((status) => (
                                                            <label key={status} className="flex items-center gap-2 text-xs">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={row.subStatuses.includes(status)}
                                                                    onChange={() => updateRow(row.rowNumber, "subStatuses", row.subStatuses.includes(status)
                                                                        ? row.subStatuses.filter((item) => item !== status)
                                                                        : [...row.subStatuses, status])}
                                                                />
                                                                {status}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </fieldset>
                                            )}
                                            <label className="text-xs font-medium sm:col-span-2 lg:col-span-3">Project Description
                                                <textarea className={`${inputClass} min-h-20 resize-y`} value={row.description} onChange={(event) => updateRow(row.rowNumber, "description", event.target.value)} />
                                            </label>
                                            <label className="text-xs font-medium sm:col-span-2 lg:col-span-3">Latest Remark
                                                <textarea className={`${inputClass} min-h-16 resize-y`} value={row.remark} onChange={(event) => updateRow(row.rowNumber, "remark", event.target.value)} />
                                            </label>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}

                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700">Close</button>
                    {rows.length > 0 && (
                        <button
                            type="button"
                            onClick={importRows}
                            disabled={busy || invalidCount > 0}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {busy ? "Importing..." : `Import ${rows.length} Project${rows.length === 1 ? "" : "s"}`}
                        </button>
                    )}
                </div>
            </section>
        </div>
    );
}
