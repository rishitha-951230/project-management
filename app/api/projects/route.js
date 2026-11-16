import { auth } from "../../../auth";
import { prisma } from "../../../lib/prisma";
import { normalizeSubstatuses } from "../../../lib/project-options";
import { toProjectData, validateProjectInput } from "../../../lib/project-data";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    const projects = await prisma.project.findMany({ orderBy: { updatedAt: "desc" } });
    return Response.json(projects.map((project) => ({
        ...project,
        subStatuses: normalizeSubstatuses(project.subStatuses),
    })));
}

export async function POST(request) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    let input;
    try {
        input = await request.json();
    } catch {
        return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const validationError = validateProjectInput(input);
    if (validationError) return Response.json({ error: validationError }, { status: 400 });

    const project = await prisma.project.create({
        data: toProjectData(input, session.user.id),
    });
    return Response.json(project, { status: 201 });
}

export async function PATCH(request) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    let input;
    try {
        input = await request.json();
    } catch {
        return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    if (typeof input?.id !== "string" || !input.id) {
        return Response.json({ error: "Project ID is required." }, { status: 400 });
    }
    const validationError = validateProjectInput(input);
    if (validationError) return Response.json({ error: validationError }, { status: 400 });

    const project = await prisma.project.update({
        where: { id: input.id },
        data: toProjectData(input),
    });
    return Response.json(project);
}
