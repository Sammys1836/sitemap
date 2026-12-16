// Run with Node.js 24: node --test index.test.mjs
// All requests are intercepted. No live keys, connections, or users.
import { test } from "node:test";
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
const scoped = new AsyncLocalStorage();
const site = "https://www.magmahookah.com";
const db = "https://mock.supabase.co";
const pub = "sb_publishable_fake";
const secret = "sb_secret_mock";
const pwd = " sample embedded spaces ";
const tokens = {
  access_token: "test-access",
  refresh_token: "test-refresh",
  expires_in: 3600,
  token_type: "bearer",
};
const email = "owner@example.invalid";
const env = {
  SUPABASE_URL: db,
  SUPABASE_SECRET_KEYS: JSON.stringify({ default: secret }),
  SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: pub }),
};
globalThis.Deno = { env: { get: (k) => env[k] }, serve: () => {} };
globalThis.fetch = async (raw, o) => {
  const trace = scoped.getStore();
  const url = new URL(raw);
  const h = new Headers(o.headers);
  const path = url.pathname;
  const body = o.body && JSON.parse(o.body);
  const item = { path, query: url.search, origin: url.origin, h, body };
  trace.calls.push(item);
  const { mode } = trace;
  if (path.endsWith("claim_username_login")) {
    if (mode === "fail") throw Error("Detail with secret test fixture.");
    return Response.json(mode === "null" ? null : mode !== "block");
  }
  if (path.endsWith("resolve_login")) {
    return Response.json(mode === "unknown" ? null : email);
  }
  if (path.endsWith("token")) {
    if (mode === "wrong") {
      return Response.json({ message: "Some arbitrary private auth data" }, {
        status: 400,
      });
    }
    const user = {
      id: "uuid1",
      email: mode === "email" ? "other@example.invalid" : email,
      email_confirmed_at: mode === "unverified" ? null : "2026-01-01",
    };
    return Response.json({ ...tokens, user, session_id: "private" });
  }
  if (path.endsWith("profiles")) {
    const row = {
      id: mode === "id" ? "uuid2" : "uuid1",
      username: mode === "username" ? "rename" : "magma.01",
    };
    return Response.json(mode === "duplicate" ? [row, row] : [row]);
  }
  if (path.endsWith("logout")) return new Response(null, { status: 204 });
  throw Error("Unexpected URL");
};
const { login } = await import("./index.ts");
async function send(mode, fields = {}, headers = {}, method = "POST") {
  const o = { mode, calls: [] };
  const req = new Request(db + "/functions/v1/username-login", {
    method,
    headers: {
      "origin": site,
      "Content-Type": "application/json",
      "cf-connecting-ip": "192.0.2.32",
      ...headers,
    },
    body: method === "POST"
      ? JSON.stringify({ username: " MaGma.01 ", password: pwd, ...fields })
      : null,
  });
  const res = await scoped.run(o, () => login(req));
  return { ...o, res };
}
test("preflight, allowlist and body caps", async () => {
  const p = await send("ok", {}, {}, "OPTIONS");
  assert.equal(p.res.status, 204);
  assert.equal(p.res.headers.get("access-control-allow-origin"), site);
  for (
    const [fields, headers, status] of [
      [{}, { "origin": "https://www.magmahookah.com.example.test" }, 403],
      [{}, { "content-type": "text/plain" }, 400],
      [{ password: "abc".repeat(2000) }, {}, 400],
      [{ username: "ab" }, {}, 400],
      [{ username: "123x" }, {}, 400],
      [{ password: 12 }, {}, 400],
      [{ username: "a@b.com" }, {}, 400],
      [{ password: "" }, {}, 400],
      [{}, { "content-length": "9999" }, 400],
    ]
  ) {
    const a = await send("ok", fields, headers);
    assert.equal(a.res.status, status);
    assert.equal(a.calls.length, 0);
  }
});
test("normalized login and private RPC, public password grant, auth.uid scoped profile", async () => {
  const { calls, res } = await send("ok");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await res.json(), tokens);
  const [guard, rpc, grant, read] = calls;
  assert.equal(calls.length, 4);
  for (const c of calls) {
    assert.equal(c.origin, db);
    assert.ok(
      ![pwd, email, secret, tokens.access_token].some((v) =>
        c.query.includes(v)
      ),
    );
  }
  for (const col of ["p_user_hash", "p_ip_hash"]) {
    assert.match(guard.body[col], /^[0-9a-f]{64}$/);
  }
  assert.deepEqual(rpc.body, { p_username: "magma.01" });
  assert.equal(rpc.h.get("apikey"), secret);
  assert.equal(grant.h.get("apikey"), pub);
  assert.equal(grant.h.has("authorization"), false);
  assert.equal(grant.query, "?grant_type=password");
  assert.deepEqual(grant.body, { email, password: pwd });
  assert.equal(read.h.get("apikey"), pub);
  assert.equal(read.h.get("authorization"), "Bearer " + tokens.access_token);
  const other = await send("ok", { username: "magma.01" }, {
    "cf-connecting-ip": "192.0.2.33",
  });
  assert.equal(other.calls[0].body.p_user_hash, guard.body.p_user_hash);
  assert.notEqual(other.calls[0].body.p_ip_hash, guard.body.p_ip_hash);
});
test("fail closed, avoid account disclosure, revoke grant on mismatched/changed user", async () => {
  const start = performance.now();
  const all = await Promise.all(
    [
      "wrong",
      "unknown",
      "id",
      "username",
      "duplicate",
      "unverified",
      "email",
      "block",
      "null",
      "fail",
    ].map((m) => send(m)),
  );
  assert.ok(performance.now() - start >= 890);
  const privateMessage = { error: "Invalid username or password." };
  for (const { mode, calls, res } of all) {
    const data = await res.json();
    assert.equal(
      res.status,
      mode === "block" ? 429 : (mode === "null" || mode === "fail") ? 503 : 401,
    );
    assert.deepEqual(Object.keys(data), ["error"]);
    if (res.status === 401) assert.deepEqual(data, privateMessage);
    if (["block", "null", "fail"].includes(mode)) assert.equal(calls.length, 1);
    if (["id", "username", "duplicate", "email", "unverified"].includes(mode)) {
      assert.equal(calls.at(-1).path, "/auth/v1/logout");
      assert.equal(calls.at(-1).query, "?scope=local");
    }
  }
});
