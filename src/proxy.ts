import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.SESSION_SECRET);
const PUBLIC = ["/login", "/cadastro"];
const SOMENTE_ADMIN = ["/configuracao", "/usuarios"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("sessao")?.value;

  let perfil: string | null = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret);
      perfil = (payload as { perfil?: string }).perfil ?? null;
    } catch {}
  }
  const autenticado = perfil !== null;
  const isPublic = PUBLIC.some((p) => pathname.startsWith(p));

  if (!autenticado && !isPublic) return NextResponse.redirect(new URL("/login", req.url));
  if (autenticado && isPublic) return NextResponse.redirect(new URL("/dashboard", req.url));

  if (autenticado && perfil !== "Administrador" && SOMENTE_ADMIN.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };
