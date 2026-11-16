import { notFound } from "next/navigation";
import { prisma } from "../../../../lib/prisma";
import { normalizeSubstatuses } from "../../../../lib/project-options";
import ProjectDetails from "../../../components/ProjectDetails";

export default async function ProjectPage({ params }) {
    const { id } = await params;
    const record = await prisma.project.findUnique({ where: { id } });
    if (!record) notFound();
    const project = { ...record, subStatuses: normalizeSubstatuses(record.subStatuses) };

    return <ProjectDetails project={project} />;
}
