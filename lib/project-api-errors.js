export function getProjectSchemaErrorResponse(cause) {
    if (cause?.code !== "P2021" && cause?.code !== "P2022") return null;
    return Response.json({
        error: "The project database schema is out of date. Back up the database, review the schema changes, then run npm run db:push.",
    }, { status: 503 });
}
