import { NextResponse } from "next/server";
import { getAuth0Config, getAuth0LogoutUrl } from "../../../../lib/auth0-config";

export function GET() {
    const { issuer, configured } = getAuth0Config();
    const logoutUrl = getAuth0LogoutUrl({ issuer });
    if (!configured || !logoutUrl) {
        return new Response("Auth0 sign-out is not configured.", { status: 503 });
    }

    return NextResponse.redirect(logoutUrl);
}
