import assert from "node:assert/strict";
import test from "node:test";
import { readJsonResponse } from "./api-response.js";

test("API response reader reports empty and malformed responses with their status", async () => {
    await assert.rejects(
        readJsonResponse(new Response(null, { status: 500 }), "Excel preview"),
        /Excel preview returned an empty response \(HTTP 500\)/
    );
    await assert.rejects(
        readJsonResponse(new Response("not json", { status: 502 }), "Excel preview"),
        /Excel preview returned an invalid response \(HTTP 502\)/
    );
});

test("API response reader parses JSON bodies", async () => {
    assert.deepEqual(
        await readJsonResponse(Response.json({ rows: [] }), "Excel preview"),
        { rows: [] }
    );
});
