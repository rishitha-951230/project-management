"use client";

import { useState } from "react";
import {
    ASSIGNEE_OPTIONS,
    PENDING_WITH_OPTIONS,
    PROJECT_STATUSES,
    STATUS_SUBSTATUSES,
    normalizeSubstatuses,
} from "../../lib/project-options";
import { getDateOnly } from "../../lib/project-tracking";

const EMPTY_FORM = {
    projectNumber: "",
    name: "",
    location: "",
    description: "",
    startDate: "",
    proposalSubmissionDate: "",
    status: "",
    subStatuses: [],
    pendingWith: "",
    assignee: "",
    poReceivedDate: "",
    remark: "",
    invoicing: null,
};

const inputClass =
    "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

function getInitialForm(project) {
    if (!project) return EMPTY_FORM;
    return {
        ...project,
        startDate: getDateOnly(project.startDate) || "",
        proposalSubmissionDate: getDateOnly(project.proposalSubmissionDate) || "",
        poReceivedDate: getDateOnly(project.poReceivedDate) || "",
        subStatuses: normalizeSubstatuses(project.subStatuses || []),
    };
}

export default function ProjectForm({ project, onSave, onCancel, saving }) {
    const [form, setForm] = useState(() => getInitialForm(project));
    const substatuses = STATUS_SUBSTATUSES[form.status] || [];

    function update(field, value) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    function changeStatus(status) {
        setForm((current) => ({
            ...current,
            status,
            subStatuses: [],
            pendingWith: status === "Pending for Proposal Sign-Off"
                ? "Sasol"
                : current.status === "Pending for Proposal Sign-Off" ? "" : current.pendingWith,
        }));
    }

    function toggleSubstatus(value) {
        setForm((current) => ({
            ...current,
            subStatuses: current.subStatuses.includes(value)
                ? current.subStatuses.filter((item) => item !== value)
                : [...current.subStatuses, value],
        }));
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSave(form);
            }}
            className="grid gap-5 md:grid-cols-2"
        >
            <label className="text-sm font-medium">
                Project Number / ServiceNow Reference
                <input className={inputClass} value={form.projectNumber || ""} onChange={(event) => update("projectNumber", event.target.value)} maxLength={100} />
            </label>
            <label className="text-sm font-medium">
                Project Name
                <input className={inputClass} value={form.name} onChange={(event) => update("name", event.target.value)} required maxLength={200} />
            </label>
            <label className="text-sm font-medium">
                Location
                <input className={inputClass} value={form.location} onChange={(event) => update("location", event.target.value)} required maxLength={200} />
            </label>
            <label className="text-sm font-medium md:col-span-2">
                Project Description
                <textarea className={`${inputClass} min-h-20 resize-y`} value={form.description} onChange={(event) => update("description", event.target.value)} />
            </label>
            <label className="text-sm font-medium">
                Project Start Date
                <input type="date" className={inputClass} value={form.startDate} onChange={(event) => update("startDate", event.target.value)} required />
            </label>
            <label className="text-sm font-medium">
                Proposal Submission Date
                <input type="date" className={inputClass} value={form.proposalSubmissionDate || ""} onChange={(event) => update("proposalSubmissionDate", event.target.value)} />
            </label>
            <label className="text-sm font-medium">
                Project Status
                <select className={inputClass} value={form.status} onChange={(event) => changeStatus(event.target.value)} required>
                    <option value="">Select Project Status</option>
                    {PROJECT_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
            </label>

            {substatuses.length > 0 && form.status !== "WIP by HCL" && (
                <fieldset className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-700 md:col-span-2">
                    <legend className="px-1 text-sm font-medium">Completed Sub-steps</legend>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        {substatuses.map((step) => (
                            <label key={step} className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                                <input
                                    type="checkbox"
                                    checked={form.subStatuses.includes(step)}
                                    onChange={() => toggleSubstatus(step)}
                                    className="size-4 accent-blue-600"
                                />
                                {step}
                            </label>
                        ))}
                    </div>
                </fieldset>
            )}

            <label className="text-sm font-medium">
                Pending With
                {form.status === "Pending for Proposal Sign-Off" ? (
                    <div className={`${inputClass} bg-zinc-100 dark:bg-zinc-800`}>Sasol (required for this status)</div>
                ) : (
                    <select className={inputClass} value={form.pendingWith} onChange={(event) => update("pendingWith", event.target.value)} required>
                        <option value="">Select Pending With</option>
                        {PENDING_WITH_OPTIONS.map((organization) => <option key={organization} value={organization}>{organization}</option>)}
                    </select>
                )}
            </label>
            <label className="text-sm font-medium">
                Assignee
                <select className={inputClass} value={form.assignee} onChange={(event) => update("assignee", event.target.value)} required>
                    <option value="">Select Assignee</option>
                    {ASSIGNEE_OPTIONS.map((assignee) => <option key={assignee} value={assignee}>{assignee}</option>)}
                </select>
            </label>

            {form.status === "WIP by HCL" && (
                <>
                    <fieldset className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-700 md:col-span-2">
                        <legend className="px-1 text-sm font-medium">Implementation Sub-steps</legend>
                        <div className="mt-2 grid gap-3 sm:grid-cols-2">
                            {substatuses.map((step) => (
                                <label key={step} className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                                    <input
                                        type="checkbox"
                                        checked={form.subStatuses.includes(step)}
                                        onChange={() => toggleSubstatus(step)}
                                        className="size-4 accent-blue-600"
                                    />
                                    {step}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <label className="text-sm font-medium">
                        PO Received Date
                        <input type="date" className={inputClass} value={form.poReceivedDate} onChange={(event) => update("poReceivedDate", event.target.value)} />
                    </label>
                </>
            )}
            {form.status !== "WIP by HCL" && (
                <label className="text-sm font-medium">
                    PO Received Date
                    <input type="date" className={inputClass} value={form.poReceivedDate || ""} onChange={(event) => update("poReceivedDate", event.target.value)} />
                </label>
            )}

            {form.status === "Closed Complete" && (
                <fieldset className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
                    <legend className="px-1 text-sm font-medium">Invoicing</legend>
                    <div className="mt-2 flex gap-5 text-sm">
                        {[["Yes", true], ["No", false]].map(([label, value]) => (
                            <label key={label} className="flex items-center gap-2">
                                <input type="radio" name="invoicing" checked={form.invoicing === value} onChange={() => update("invoicing", value)} required />
                                {label}
                            </label>
                        ))}
                    </div>
                </fieldset>
            )}

            <label className="text-sm font-medium md:col-span-2">
                Remark
                <textarea className={`${inputClass} min-h-20 resize-y`} value={form.remark} onChange={(event) => update("remark", event.target.value)} placeholder="Latest update or explanation" />
            </label>

            <div className="flex justify-end gap-3 md:col-span-2">
                <button type="button" onClick={onCancel} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700">Cancel</button>
                <button disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                    {saving ? "Saving..." : project ? "Save Changes" : "Create Project"}
                </button>
            </div>
        </form>
    );
}
