import { NextResponse, type NextRequest } from "next/server";

/**
 * embassy.100yards.in shows the Embassy Millennium mini site at its root.
 * Everything else on that host (assets, /api/lead) is the same Worker, unchanged.
 */
export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").toLowerCase();
  if (host.startsWith("embassy.")) {
    const url = request.nextUrl.clone();
    url.pathname = "/enquire/embassy-millennium";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/"] };
