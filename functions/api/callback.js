const STATE_COOKIE_PREFIX = "__Host-decap_oauth_state_";
const STATE_TTL_SECONDS = 10 * 60;
const STATE_PATTERN = /^[a-f0-9]{64}$/;
const CMS_ORIGINS = new Set([
  "https://aquaclear.pages.dev",
  "https://aquaclearwatermanagement.com",
]);

function getCookie(request, name) {
  const cookies = request.headers.get("Cookie")?.split(";") ?? [];
  const cookie = cookies.find((part) => part.trim().startsWith(`${name}=`));
  return cookie ? cookie.trim().slice(name.length + 1) : undefined;
}

function clearStateCookie(name) {
  return `${name}=; Max-Age=0; Path=/; Secure; HttpOnly; SameSite=Lax`;
}

function renderBody(status, content) {
  const protocolMessage = `authorization:github:${status}:${JSON.stringify(content)}`;
  const serializedMessage = JSON.stringify(protocolMessage)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>GitHub authorization</title></head>
<body><script>
  const opener = window.opener;
  const cmsOrigins = ${JSON.stringify([...CMS_ORIGINS])};
  const authorizationMessage = ${serializedMessage};
  const receiveMessage = (event) => {
    if (event.source !== opener || !cmsOrigins.includes(event.origin)) return;
    opener.postMessage(authorizationMessage, event.origin);
    window.removeEventListener("message", receiveMessage, false);
  };
  window.addEventListener("message", receiveMessage, false);
  opener?.postMessage("authorizing:github", "*");
</script></body></html>`;
}

function callbackResponse(status, content, httpStatus, stateCookie) {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Content-Type": "text/html;charset=UTF-8",
    "Referrer-Policy": "no-referrer",
  });
  if (stateCookie) headers.set("Set-Cookie", clearStateCookie(stateCookie));

  return new Response(renderBody(status, content), {
    status: httpStatus,
    headers,
  });
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET" },
    });
  }

  const url = new URL(request.url);
  const state = url.searchParams.get("state") ?? "";
  const stateCookie = STATE_PATTERN.test(state)
    ? `${STATE_COOKIE_PREFIX}${state}`
    : undefined;
  const issuedAt = stateCookie ? Number(getCookie(request, stateCookie)) : NaN;
  const now = Date.now();
  const stateIsValid =
    Number.isSafeInteger(issuedAt) &&
    issuedAt <= now + 30_000 &&
    now - issuedAt <= STATE_TTL_SECONDS * 1000;

  if (!stateIsValid) {
    return callbackResponse(
      "error",
      { error: "Invalid or expired OAuth state" },
      400,
      stateCookie,
    );
  }

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return callbackResponse(
      "error",
      { error: "GitHub OAuth is not configured" },
      500,
      stateCookie,
    );
  }

  const code = url.searchParams.get("code");
  if (!code) {
    const error = url.searchParams.get("error") ?? "GitHub did not return an authorization code";
    return callbackResponse("error", { error }, 401, stateCookie);
  }

  try {
    const response = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "aquaclear-decap-cms",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/api/callback`,
      }),
    });
    const result = await response.json();

    if (!response.ok || result.error || typeof result.access_token !== "string") {
      return callbackResponse(
        "error",
        { error: result.error_description ?? result.error ?? "GitHub authorization failed" },
        401,
        stateCookie,
      );
    }

    return callbackResponse(
      "success",
      { token: result.access_token, provider: "github" },
      200,
      stateCookie,
    );
  } catch {
    return callbackResponse(
      "error",
      { error: "GitHub authorization could not be completed" },
      502,
      stateCookie,
    );
  }
}
