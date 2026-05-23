// Minimal Cloudflare Worker for generating and resolving short URLs with
// Google Safe Browsing validation.
// Bind a KV namespace named "LINKS" and set the secret GOOGLE_API_KEY.

const Silian_corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(Silian_request, Silian_env, Silian_ctx) {
    const Silian_url = new URL(Silian_request.url);

    if (Silian_request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }));
    }

    if (Silian_request.method === "POST" && Silian_url.pathname === "/") {
      return withCors(await handlePost(Silian_request, Silian_env.LINKS, Silian_env));
    }

    if (Silian_request.method === "GET") {
      const Silian_key = Silian_url.pathname.slice(1);
      if (Silian_key) {
        const Silian_target = await Silian_env.LINKS.get(Silian_key);
        if (Silian_target) {
          return Response.redirect(Silian_target, 302);
        }
      }
      return new Response("Not found", { status: 404 });
    }

    return new Response("Method not allowed", { status: 405 });
  },
};

function withCors(Silian_response) {
  Object.entries(Silian_corsHeaders).forEach(([Silian_k, Silian_v]) => Silian_response.headers.set(Silian_k, Silian_v));
  return Silian_response;
}

async function handlePost(Silian_request, Silian_LINKS, Silian_env) {
  let Silian_data;
  try {
    Silian_data = await Silian_request.json();
  } catch {
    return jsonError(400, "Invalid JSON");
  }

  const Silian_url = Silian_data?.url;
  if (
    typeof Silian_url !== "string" ||
    (!Silian_url.startsWith("http://") && !Silian_url.startsWith("https://"))
  ) {
    return jsonError(400, "Invalid url");
  }

  let Silian_isSafe;
  try {
    Silian_isSafe = await checkUnsafeUrl(Silian_url, Silian_env);
  } catch (Silian_err) {
    console.error("Safe‑Browsing lookup failed:", Silian_err);
    Silian_isSafe = true;
  }

  if (!Silian_isSafe) {
    return jsonError(400, "Unsafe url");
  }

  const Silian_key = await generateKey(Silian_LINKS);
  await Silian_LINKS.put(Silian_key, Silian_url);
  return new Response(JSON.stringify({ status: 200, key: `/${Silian_key}` }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function jsonError(Silian_code, Silian_message) {
  return new Response(JSON.stringify({ status: Silian_code, error: Silian_message }), {
    status: Silian_code,
    headers: { "content-type": "application/json" },
  });
}

async function checkUnsafeUrl(Silian_url, Silian_env) {
  if (!Silian_env?.GOOGLE_API_KEY) {
    console.warn("GOOGLE_API_KEY is missing – skipping Safe‑Browsing check");
    return true;
  }

  const Silian_body = JSON.stringify({
    client: { clientId: "Url-Shorten-Worker", clientVersion: "1.0.8" },
    threatInfo: {
      threatTypes: [
        "MALWARE",
        "SOCIAL_ENGINEERING",
        "POTENTIALLY_HARMFUL_APPLICATION",
        "UNWANTED_SOFTWARE",
      ],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: [{ url: Silian_url }],
    },
  });

  const Silian_res = await fetch(
    `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(
      Silian_env.GOOGLE_API_KEY.trim(),
    )}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: Silian_body,
    },
  );

  if (!Silian_res.ok) throw new Error(`Safe‑Browsing API ${Silian_res.status}`);

  const Silian_json = await Silian_res.json();
  return Object.keys(Silian_json).length === 0;
}

async function generateKey(Silian_LINKS, Silian_length = 6) {
  const Silian_chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  while (true) {
    const Silian_arr = crypto.getRandomValues(new Uint8Array(Silian_length));
    const Silian_key = Array.from(Silian_arr, (Silian_x) => Silian_chars[Silian_x % Silian_chars.length]).join("");
    if (!(await Silian_LINKS.get(Silian_key))) return Silian_key;
  }
}
