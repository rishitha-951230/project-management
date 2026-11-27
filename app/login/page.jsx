import { redirect } from "next/navigation";
import {
    adminEmailsConfigured,
    allowedEmailsConfigured,
    auth,
    auth0Configured,
} from "../../auth";
import SignInButton from "../components/SignInButton";

export default async function LoginPage() {
    const session = await auth();
    if (session?.user) redirect("/");

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5 dark:bg-zinc-950">
            <section className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-sm font-semibold text-blue-600">Network Project Management</p>
                <h1 className="mt-3 text-2xl font-semibold">Sign in to continue</h1>
                <p className="mb-7 mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                    Use an approved Auth0 account to access project tracking.
                </p>
                {auth0Configured ? (
                    allowedEmailsConfigured ? (
                        <SignInButton />
                    ) : (
                        <p role="alert" className="rounded-lg bg-amber-50 px-4 py-3 text-center text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                            Add approved addresses to AUTH_ALLOWED_EMAILS before signing in.
                        </p>
                    )
                ) : (
                    <p className="rounded-lg bg-zinc-100 px-4 py-3 text-center text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        Auth0 sign-in is not configured yet.
                    </p>
                )}
                {auth0Configured && !adminEmailsConfigured && (
                    <p className="mt-3 text-center text-xs text-zinc-500">
                        Add an address to ADMIN_EMAILS to enable the Admin role.
                    </p>
                )}
                <p className="mt-5 text-xs leading-5 text-zinc-400">
                    Access is limited to email addresses configured by your administrator.
                </p>
            </section>
        </main>
    );
}
