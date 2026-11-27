import { auth } from "../../../../../auth";
import { prisma } from "../../../../../lib/prisma";
import { getProjectNumberKey } from "../../../../../lib/project-data";
import { parseProjectWorkbook } from "../../../../../lib/project-import";
import { getProjectSchemaErrorResponse } from "../../../../../lib/project-api-errors";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_ROWS = 500;

export async function POST(request) {
    const session = await auth();
    if (!session?.user?.id) {
        return Response.json({ error: "Authentication required." }, { status: 401 });
    }

    let formData;
    try {
        formData = await request.formData();
    } catch {
        return Response.json({ error: "Upload a valid Excel workbook." }, { status: 400 });
    }

    const file = formData.get("file");
    if (!file || typeof file.arrayBuffer !== "function" || typeof file.name !== "string") {
        return Response.json({ error: "Choose an Excel workbook to upload." }, { status: 400 });
    }
    if (!/\.(xlsx|xls)$/i.test(file.name)) {
        return Response.json({ error: "Only .xlsx and .xls files are supported." }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
        return Response.json({ error: "The workbook must be 10 MB or smaller." }, { status: 413 });
    }

    let rows;
    try {
        rows = parseProjectWorkbook(Buffer.from(await file.arrayBuffer()));
    } catch (cause) {
        return Response.json(
            { error: cause instanceof Error ? cause.message : "Could not read the Excel workbook." },
            { status: 400 }
        );
    }
    if (rows.length === 0) {
        return Response.json({ error: "The worksheet does not contain any project rows." }, { status: 400 });
    }
    if (rows.length > MAX_ROWS) {
        return Response.json({ error: `Import up to ${MAX_ROWS} project rows at a time.` }, { status: 400 });
    }

    const seen = new Set();
    for (const row of rows) {
        const key = getProjectNumberKey(row.projectNumber);
        row.duplicateInFile = Boolean(key && seen.has(key));
        if (key) seen.add(key);
    }

    const keys = [...new Set(rows.map((row) => getProjectNumberKey(row.projectNumber)).filter(Boolean))];
    let existing = [];
    try {
        existing = keys.length
            ? await prisma.project.findMany({
                where: { projectNumberKey: { in: keys } },
                select: { projectNumberKey: true },
            })
            : [];
    } catch (cause) {
        const response = getProjectSchemaErrorResponse(cause);
        if (response) return response;
        throw cause;
    }
    const existingKeys = new Set(existing.map(({ projectNumberKey }) => projectNumberKey));

    return Response.json({
        rows: rows.map((row) => ({
            ...row,
            duplicateExisting: Boolean(getProjectNumberKey(row.projectNumber) && existingKeys.has(getProjectNumberKey(row.projectNumber))),
        })),
    });
}
