import assert from "node:assert/strict";
import test from "node:test";
import { getAuth0Config, getAuth0LogoutUrl } from "./auth0-config.js";

test("Auth0 configuration supports both environment variable naming conventions", () => {
    assert.deepEqual(getAuth0Config({
        AUTH0_CLIENT_ID: "client-id",
        AUTH0_CLIENT_SECRET: "client-secret",
        AUTH0_DOMAIN: "tenant.example.com",
    }), {
        clientId: "client-id",
        clientSecret: "client-secret",
        issuer: "https://tenant.example.com",
        configured: true,
    });

    assert.deepEqual(getAuth0Config({
        AUTH_AUTH0_ID: "auth-client-id",
        AUTH_AUTH0_SECRET: "auth-client-secret",
        AUTH_AUTH0_ISSUER: "https://tenant.example.com/",
    }), {
        clientId: "auth-client-id",
        clientSecret: "auth-client-secret",
        issuer: "https://tenant.example.com",
        configured: true,
    });
});

test("Auth0 logout clears the provider session without a disallowed post-logout redirect", () => {
    const url = new URL(getAuth0LogoutUrl({
        issuer: "https://tenant.example.com",
    }));

    assert.equal(url.origin, "https://tenant.example.com");
    assert.equal(url.pathname, "/v2/logout");
    assert.equal(url.search, "");
    assert.equal(getAuth0LogoutUrl({ issuer: undefined }), null);
});
