import NavigationSidebar from "./NavigationSidebar";
import SignOutButton from "./SignOutButton";

export default function AppShell({ session, children }) {
    return (
        <div className="flex min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
            <NavigationSidebar />
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="border-b border-zinc-200 bg-white px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-8">
                    <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold tracking-tight md:hidden">Network Project Management</span>
                        <span className="hidden text-sm text-zinc-500 md:block">
                            {session.localBypass ? "Local development mode" : (session.user.role || "MEMBER")}
                        </span>
                        <div className="ml-auto flex items-center gap-3">
                            <span className="hidden text-right sm:block">
                                <span className="block text-sm font-medium">{session.user.name || session.user.email}</span>
                                {session.localBypass && <span className="block text-xs text-zinc-500">Local development mode</span>}
                            </span>
                            {!session.localBypass && <SignOutButton />}
                        </div>
                    </div>
                </header>
                <div className="min-w-0 flex-1 overflow-y-auto">{children}</div>
            </div>
        </div>
    );
}
