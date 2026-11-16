import { auth } from "../../../auth";
import ProjectListPage from "../../components/ProjectListPage";

export default async function MyTasksPage() {
    const session = await auth();
    return <ProjectListPage myTasks user={session.user} initialView="active" />;
}
