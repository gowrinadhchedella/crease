import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/profile",
  "/players",
  "/matches",
  "/my-matches",
  "/connections",
  "/notifications",
  "/pro",
];

const AUTH_PREFIXES = ["/login", "/sign-up"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Allow the marketing site to render before hosted Supabase is configured.
  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Forces a token refresh if needed — must run before any Server Component renders.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PREFIXES.some((p) => pathname.startsWith(p));

  // Redirect responses must carry forward any cookies the refresh above set on
  // `response` above (e.g. a rotated refresh token) — otherwise the browser
  // keeps a now-invalidated token and the next request's refresh fails,
  // silently logging the user out across a redirect hop.
  function redirectTo(pathname: string, extra?: (url: URL) => void) {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    extra?.(url);
    const redirectResponse = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
    return redirectResponse;
  }

  if (!user && isProtected) {
    return redirectTo("/login", (url) => url.searchParams.set("next", pathname));
  }

  if (user && (isProtected || pathname === "/profile-setup")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", user.id)
      .maybeSingle();

    if (profile && !profile.onboarding_completed && pathname !== "/profile-setup") {
      return redirectTo("/profile-setup");
    }
  }

  if (user && isAuthPage) {
    return redirectTo("/dashboard");
  }

  return response;
}
