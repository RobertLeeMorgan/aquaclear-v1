const STATE_COOKIE_PREFIX = "__Host-decap_oauth_state_";
const STATE_TTL_SECONDS = 10 * 60;

function createState() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET" },
    });
  }

  if (!env.GITHUB_CLIENT_ID) {
    return new Response("GitHub OAuth is not configured", { status: 500 });
  }

  const url = new URL(request.url);
  const state = createState();
  const stateCookie = `${STATE_COOKIE_PREFIX}${state}`;
  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  authorizeUrl.searchParams.set("redirect_uri", `${url.origin}/api/callback`);
  authorizeUrl.searchParams.set("scope", "repo user");
  authorizeUrl.searchParams.set("state", state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizeUrl.href,
      "Cache-Control": "no-store",
      "Set-Cookie": `${stateCookie}=${Date.now()}; Max-Age=${STATE_TTL_SECONDS}; Path=/; Secure; HttpOnly; SameSite=Lax`,
    },
  });
}
