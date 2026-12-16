// Public POST entry. The customer's password is checked only by Supabase Auth.
// Deploy with verify_jwt=false. A caller has no access token until sign-in.
const trusted = new Set([
  "https://www.magmahookah.com",
  "https://magmahookah.com",
]);
const limit = 4096;
const encoder = new TextEncoder();

function readKey(group: string, legacy: string): string {
  const key = JSON.parse(Deno.env.get(group) || "{}").default ||
    Deno.env.get(legacy);
  if (typeof key !== "string" || !key) throw Error("Missing configuration");
  return key;
}

async function readBody(req: Request) {
  const length = Number(req.headers.get("content-length") || "0");
  if (
    !req.body || !Number.isSafeInteger(length) || length < 0 ||
    length > limit ||
    !/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type") || "")
  ) return null;
  const reader = req.body.getReader();
  const body = new Uint8Array(limit);
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > limit - size) {
        await reader.cancel();
        return null;
      }
      body.set(value, size);
      size += value.byteLength;
    }
    return JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(body.subarray(0, size)),
    );
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

// A gateway-provided IP hint is never an authorization credential. In the
// absence of a usable value, the shared fallback still has a finite budget.
function network(headers: Headers) {
  const ip = (headers.get("cf-connecting-ip") ||
    headers.get("x-forwarded-for")?.split(",").at(-1) || "").trim();
  if (!ip || ip.length > 45 || !/^[0-9a-f:.]+$/i.test(ip)) return "unknown";
  try {
    if (!ip.includes(":")) return new URL("http://" + ip).hostname;
    const value = new URL("http://[" + ip + "]").hostname.slice(1, -1);
    const [start, end] = value.split("::");
    const head = start ? start.split(":") : [];
    const tail = end ? end.split(":") : [];
    return head.concat(Array(8 - head.length - tail.length).fill("0"), tail)
      .slice(0, 4).join(":");
  } catch {
    return "unknown";
  }
}

async function authenticate(username: string, password: string, ip: string) {
  const root = Deno.env.get("SUPABASE_URL");
  if (!root || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(root)) {
    throw Error("Configuration");
  }
  const key = readKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  const publicKey = readKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
  const hmac = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  async function bucket(value: string) {
    const digest = await crypto.subtle.sign(
      "HMAC",
      hmac,
      encoder.encode("mh-login:v1:" + value),
    );
    return Array.from(
      new Uint8Array(digest),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
  }

  // Never forward visitor headers or follow redirects to another service.
  const rpc = async (path: string, body: Record<string, string>) => {
    const headers = new Headers({
      apikey: key,
      "content-type": "application/json",
    });
    if (!key.startsWith("sb_secret_")) {
      headers.set("authorization", "Bearer " + key);
    }
    const r = await fetch(root + "/rest/v1/rpc/" + path, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) throw Error("RPC unavailable");
    return await r.json();
  };
  const accepted = await rpc("claim_username_login", {
    p_user_hash: await bucket("user:" + username),
    p_ip_hash: await bucket("ip:" + ip),
  });
  if (accepted === false) return 429;
  if (accepted !== true) throw Error("No budget");

  const email = await rpc("resolve_login", { p_username: username });
  if (typeof email !== "string" || !email.includes("@")) return 401;
  const grant = await fetch(root + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: publicKey, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
    redirect: "error",
    signal: AbortSignal.timeout(6500),
  });
  if (!grant.ok) return grant.status >= 500 ? 503 : 401;
  const { access_token, refresh_token, expires_in, token_type, user } =
    await grant.json();
  if (
    typeof access_token !== "string" || !access_token ||
    typeof refresh_token !== "string" || !refresh_token ||
    !Number.isFinite(expires_in) || expires_in <= 0 || token_type !== "bearer"
  ) return 401;
  const self = { apikey: publicKey, authorization: "Bearer " + access_token };
  let approved = false;
  try {
    if (
      !user?.email_confirmed_at || typeof user.id !== "string" || !user.id ||
      user.email?.toLowerCase() !== email.toLowerCase()
    ) return 401;
    // Check the authenticated user's own row under RLS, after the password
    // check. Do not issue a session for a reassigned email or username.
    const r = await fetch(
      root + "/rest/v1/profiles?select=id,username&limit=2",
      {
        headers: self,
        redirect: "error",
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!r.ok) throw Error("Profile unavailable");
    const rows = await r.json();
    if (
      !Array.isArray(rows) || rows.length !== 1 || rows[0].id !== user.id ||
      rows[0].username !== username
    ) return 401;
    approved = true;
    return { access_token, refresh_token, expires_in, token_type };
  } finally {
    if (!approved) {
      try {
        await fetch(root + "/auth/v1/logout?scope=local", {
          method: "POST",
          headers: self,
          redirect: "error",
          signal: AbortSignal.timeout(2500),
        });
      } catch { /* Never expose or retry an unverified session. */ }
    }
  }
}

export async function login(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || !trusted.has(origin)) {
    return new Response(null, { status: 403 });
  }
  const headers = {
    "access-control-allow-origin": origin,
    "vary": "Origin",
    "cache-control": "private, no-store",
    "access-control-allow-methods": "POST, OPTIONS",
    "x-content-type-options": "nosniff",
    "access-control-allow-headers":
      "content-type, apikey, authorization, x-client-info",
  };
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return new Response(null, { status: 405, headers });
  }
  const data = await readBody(req);
  const username = typeof data?.username === "string"
    ? data.username.trim().toLowerCase()
    : "";
  const password = data?.password;
  if (
    !/^[a-z][a-z0-9._-]{2,29}$/.test(username) ||
    typeof password !== "string" ||
    !password.length || encoder.encode(password).length > 1024
  ) {
    return Response.json({ error: "Invalid username or password." }, {
      status: 400,
      headers,
    });
  }
  const start = performance.now();
  const minimum = 900 + crypto.getRandomValues(new Uint8Array(1))[0];
  let result: Awaited<ReturnType<typeof authenticate>>;
  try {
    result = await authenticate(username, password, network(req.headers));
  } catch {
    result = 503;
  }
  // Same response and minimum duration for unknown accounts and bad passwords.
  if (typeof result !== "number") return Response.json(result, { headers });
  await new Promise((resolve) =>
    setTimeout(resolve, Math.max(0, minimum - (performance.now() - start)))
  );
  const error = result === 401
    ? "Invalid username or password."
    : result === 429
    ? "Too many attempts. Please try again in 15 minutes."
    : "Sign-in is temporarily unavailable.";
  return Response.json({ error }, { status: result, headers });
}
Deno.serve(login);
