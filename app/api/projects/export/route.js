import { auth } from "../../../../auth";
import { prisma } from "../../../../lib/prisma";
import { createProjectWorkbook } from "../../../../lib/project-export";
import { getProjectSchemaErrorResponse } from "../../../../lib/project-api-errors";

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

    if (!Array.isArray(input?.projectIds) || input.projectIds.some((id) => typeof id !== "string")) {
        return Response.json({ error: "Provide project IDs to export." }, { status: 400 });
    }
    if (input.projectIds.length > 10000) {
        return Response.json({ error: "Export up to 10,000 projects at a time." }, { status: 400 });
    }

    const ids = [...new Set(input.projectIds)];
    let found;
    try {
        found = ids.length
            ? await prisma.project.findMany({ where: { id: { in: ids } } })
            : [];
    } catch (cause) {
        const schemaResponse = getProjectSchemaErrorResponse(cause);
        if (schemaResponse) return schemaResponse;
        throw cause;
    }
    const byId = new Map(found.map((project) => [project.id, project]));
    const projects = ids.map((id) => byId.get(id)).filter(Boolean);
    const output = createProjectWorkbook(projects);

    return new Response(new Uint8Array(output), {
        headers: {
            "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "Content-Disposition": 'attachment; filename="network-projects.xlsx"',
            "Cache-Control": "no-store",
        },
    });
}
