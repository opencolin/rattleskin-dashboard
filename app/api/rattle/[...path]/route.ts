import { headers } from "next/headers";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { RATTLESKIN_URL } from "@/lib/rattleskin";

const ALLOWED_GET = new Set(["overview", "items", "digest/history"]);
const ALLOWED_POST = new Set(["repos", "projects", "sync", "translate"]);

async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const subPath = path.join("/");

  if (request.method === "GET") {
    if (!ALLOWED_GET.has(subPath)) {
      return Response.json({ error: "Not allowed" }, { status: 404 });
    }
  } else if (request.method === "POST") {
    if (!ALLOWED_POST.has(subPath)) {
      return Response.json({ error: "Not allowed" }, { status: 404 });
    }
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  } else {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  const target = new URL(`${RATTLESKIN_URL}/api/${subPath}`);
  target.search = request.nextUrl.search;

  const init: RequestInit = {
    headers: { "Content-Type": "application/json" },
    method: request.method,
  };
  if (request.method === "POST") {
    init.body = await request.text();
  }

  const upstream = await fetch(target.toString(), init);
  const text = await upstream.text();
  return new Response(text, {
    headers: { "Content-Type": "application/json" },
    status: upstream.status,
  });
}

export const GET = proxy;
export const POST = proxy;
