export const config = {
  matcher: ["/((?!assets/|.*\\..*).*)"],
};

const PROJECT_ID = "h6rkuwj8";
const DATASET = "production";
const API_VERSION = "2025-01-01";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async function middleware(request: Request): Promise<Response | undefined> {
  try {
    const url = new URL(request.url);
    const slug = decodeURIComponent(url.pathname.replace(/^\/+|\/+$/g, "").split("/")[0] || "");

    const groq = slug
      ? `*[_type == "pitchDeck" && slug.current == $slug][0]{ title, logline, "imageUrl": heroImage.asset->url }`
      : `*[_type == "pitchDeck"] | order(_updatedAt desc)[0]{ title, logline, "imageUrl": heroImage.asset->url }`;

    const sanityUrl = new URL(
      `https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${DATASET}`
    );
    sanityUrl.searchParams.set("query", groq);
    if (slug) {
      sanityUrl.searchParams.set("$slug", JSON.stringify(slug));
    }

    const [htmlRes, sanityRes] = await Promise.all([
      fetch(new URL("/index.html", request.url)),
      fetch(sanityUrl.toString()),
    ]);

    if (!htmlRes.ok) return undefined;
    let html = await htmlRes.text();

    if (sanityRes.ok) {
      const payload = (await sanityRes.json()) as {
        result?: { title?: string; logline?: string; imageUrl?: string } | null;
      };
      const deck = payload?.result;

      if (deck?.title) {
        const safeTitle = escapeHtml(deck.title);
        const safeDesc = deck.logline ? escapeHtml(deck.logline) : "";
        const safeImg = deck.imageUrl ? escapeHtml(`${deck.imageUrl}?w=1200&auto=format`) : "";

        html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

        const ogTags = [
          `<meta property="og:type" content="website" />`,
          `<meta property="og:title" content="${safeTitle}" />`,
          safeDesc ? `<meta property="og:description" content="${safeDesc}" />` : "",
          safeDesc ? `<meta name="description" content="${safeDesc}" />` : "",
          safeImg ? `<meta property="og:image" content="${safeImg}" />` : "",
          `<meta name="twitter:card" content="${safeImg ? "summary_large_image" : "summary"}" />`,
          `<meta name="twitter:title" content="${safeTitle}" />`,
          safeDesc ? `<meta name="twitter:description" content="${safeDesc}" />` : "",
          safeImg ? `<meta name="twitter:image" content="${safeImg}" />` : "",
        ]
          .filter(Boolean)
          .join("\n    ");

        html = html.replace("</head>", `    ${ogTags}\n  </head>`);
      }
    }

    return new Response(html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return undefined;
  }
}
