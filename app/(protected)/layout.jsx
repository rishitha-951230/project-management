import { redirect } from "next/navigation";
import { auth } from "../../auth";
import AppShell from "../components/AppShell";

export default async function ProtectedLayout({ children }) {
    const session = await auth();
    if (!session?.user) redirect("/login");

    return <AppShell session={session}>{children}</AppShell>;
}
