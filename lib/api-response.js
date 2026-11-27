export async function readJsonResponse(response, action) {
    const body = await response.text();
    if (!body.trim()) {
        throw new Error(`${action} returned an empty response (HTTP ${response.status}).`);
    }

    try {
        return JSON.parse(body);
    } catch {
        throw new Error(`${action} returned an invalid response (HTTP ${response.status}).`);
    }
}
