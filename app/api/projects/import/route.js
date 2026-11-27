import { auth } from "../../../../auth";
import { prisma } from "../../../../lib/prisma";
import { getProjectNumberKey, toProjectData, validateProjectInput } from "../../../../lib/project-data";
import { getProjectSchemaErrorResponse } from "../../../../lib/project-api-errors";

const MAX_ROWS = 500;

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

    if (!Array.isArray(input?.projects) || input.projects.length === 0 || input.projects.length > MAX_ROWS) {
        return Response.json({ error: `Choose between 1 and ${MAX_ROWS} valid project rows to import.` }, { status: 400 });
    }

    const seen = new Set();
    for (const [index, project] of input.projects.entries()) {
        if (!getProjectNumberKey(project?.projectNumber)) {
            return Response.json({ error: `Row ${index + 1}: project number is required.` }, { status: 400 });
        }
        const key = getProjectNumberKey(project.projectNumber);
        if (seen.has(key)) {
            return Response.json({ error: `Row ${index + 1}: project number is duplicated in this import.` }, { status: 400 });
        }
        seen.add(key);
        const validationError = validateProjectInput(project);
        if (validationError) {
            return Response.json({ error: `Row ${index + 1}: ${validationError}` }, { status: 400 });
        }
    }

    const keys = [...seen];
    try {
        const existing = await prisma.project.findMany({
            where: { projectNumberKey: { in: keys } },
            select: { projectNumberKey: true },
        });
        const existingKeys = new Set(existing.map(({ projectNumberKey }) => projectNumberKey));
        const rowsToCreate = input.projects.filter(
            (project) => !existingKeys.has(getProjectNumberKey(project.projectNumber))
        );
        const skipped = input.projects.length - rowsToCreate.length;

        const result = rowsToCreate.length
            ? await prisma.project.createMany({
                data: rowsToCreate.map((project) => toProjectData(project, session.user.id)),
                skipDuplicates: true,
            })
            : { count: 0 };

        return Response.json({ created: result.count, skipped: skipped + rowsToCreate.length - result.count });
    } catch (cause) {
        const response = getProjectSchemaErrorResponse(cause);
        if (response) return response;
        throw cause;
    }
}
