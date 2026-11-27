"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const mainLinks = [
    { href: "/", label: "Dashboard" },
    { href: "/projects?view=active", label: "Projects" },
    { href: "/team", label: "Team" },
    { href: "/my-tasks", label: "My Tasks" },
];

function NavigationLink({ href, label, active }) {
    return (
        <Link
            href={href}
            className={`block truncate rounded-lg px-3 py-2 text-sm transition ${
                active
                    ? "bg-blue-50 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
        >
            {label}
        </Link>
    );
}

export default function NavigationSidebar() {
    const pathname = usePathname();
    const [projects, setProjects] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let mounted = true;
        function loadProjects() {
            fetch("/api/projects", { cache: "no-store" })
                .then(async (response) => {
                    const result = await response.json();
                    if (!response.ok) throw new Error(result.error || "Could not load projects.");
                    if (mounted) {
                        setProjects(result);
                        setError("");
                    }
                })
                .catch((cause) => {
                    if (mounted) setError(cause.message);
                });
        }

        loadProjects();
        window.addEventListener("projects-updated", loadProjects);
        return () => {
            mounted = false;
            window.removeEventListener("projects-updated", loadProjects);
        };
    }, []);

    function isActive(href) {
        const path = href.split("?")[0];
        return path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
    }

    return (
        <>
            <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-white px-4 py-5 dark:border-zinc-800 dark:bg-zinc-900 md:flex">
                <Link href="/" className="mb-7 px-3 text-lg font-semibold tracking-tight">Network Project Management</Link>
                <nav className="space-y-1">
                    {mainLinks.map((item) => (
                        <NavigationLink key={item.label} {...item} active={isActive(item.href)} />
                    ))}
                </nav>

                <div className="mt-8 min-h-0 flex-1">
                    <div className="mb-2 flex items-center justify-between px-3">
                        <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Projects</h2>
                        <Link href="/projects?view=active" className="text-xs text-blue-600 hover:underline">View all</Link>
                    </div>
                    <div className="mb-3 grid grid-cols-3 gap-1">
                        {[
                            ["Active", "active"],
                            ["Completed", "completed"],
                            ["Incomplete", "incomplete"],
                        ].map(([label, view]) => (
                            <Link key={view} href={`/projects?view=${view}`} className="rounded px-1 py-1 text-center text-[11px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                {label}
                            </Link>
                        ))}
                    </div>
                    <div className="max-h-full space-y-1 overflow-y-auto">
                        {projects.map((project) => (
                            <NavigationLink
                                key={project.id}
                                href={`/projects/${project.id}`}
                                label={project.name}
                                active={pathname === `/projects/${project.id}`}
                            />
                        ))}
                        {error && <p role="alert" className="px-3 py-2 text-xs text-red-600">{error}</p>}
                        {!error && projects.length === 0 && <p className="px-3 py-2 text-xs text-zinc-400">No projects yet</p>}
                    </div>
                </div>
            </aside>
            <nav className="flex gap-1 overflow-x-auto border-b border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900 md:hidden">
                {mainLinks.map((item) => (
                    <NavigationLink key={item.label} {...item} active={isActive(item.href)} />
                ))}
            </nav>
        </>
    );
}
