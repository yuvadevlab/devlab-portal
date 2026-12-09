import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { api, getAuthToken, purgeClientSession, resumeClientSession } from "./api-client";

const originalFetch = globalThis.fetch;

function createStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

function createToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
  ).toString("base64url");
  return `header.${payload}.signature`;
}

function installBrowserGlobals(): void {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: createStorage(),
      sessionStorage: createStorage(),
      location: { pathname: "/login", origin: "https://portal.example", href: "" },
    },
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { cookie: "" },
  });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  Reflect.deleteProperty(globalThis, "window");
  Reflect.deleteProperty(globalThis, "document");
});

describe("Portal API client session lifecycle", () => {
  it("allows API requests after a successful login resumes a purged session", async () => {
    installBrowserGlobals();
    const token = createToken();
    purgeClientSession();
    resumeClientSession(token);

    let authorization: string | null = null;
    globalThis.fetch = async (_input, init) => {
      authorization = new Headers(init?.headers).get("authorization");
      return new Response(JSON.stringify({ isActive: true }), { status: 200 });
    };

    await api.getApp("ai-studio", token);

    assert.equal(authorization, `Bearer ${token}`);
    assert.equal(getAuthToken(), token);
  });

  it("does not let a stale request invalidate a newer authenticated session", async () => {
    installBrowserGlobals();
    const oldToken = createToken();
    const newToken = createToken();
    resumeClientSession(oldToken);

    let resolveResponse!: (response: Response) => void;
    globalThis.fetch = () =>
      new Promise<Response>((resolve) => {
        resolveResponse = resolve;
      });

    const staleRequest = api.getMe();
    purgeClientSession();
    resumeClientSession(newToken);
    resolveResponse(new Response("unauthorized", { status: 401, statusText: "Unauthorized" }));

    await assert.rejects(staleRequest, /API error 401/);
    assert.equal(getAuthToken(), newToken);
  });
});
