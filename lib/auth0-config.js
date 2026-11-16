export function getAuth0Config(env = process.env) {
    const clientId = env.AUTH_AUTH0_ID || env.AUTH0_CLIENT_ID;
    const clientSecret = env.AUTH_AUTH0_SECRET || env.AUTH0_CLIENT_SECRET;
    const domain = env.AUTH_AUTH0_ISSUER || env.AUTH0_DOMAIN;
    const issuer = domain
        ? `${/^https?:\/\//i.test(domain) ? "" : "https://"}${domain}`.replace(/\/+$/, "")
        : undefined;

    return {
        clientId,
        clientSecret,
        issuer,
        configured: Boolean(clientId && clientSecret && issuer),
    };
}

export function getAuth0LogoutUrl({ issuer }) {
    if (!issuer) return null;
    return new URL("/v2/logout", issuer).toString();
}
