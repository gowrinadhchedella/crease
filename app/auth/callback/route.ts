import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/dashboard";
  // Only allow relative in-app redirects
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Ensure Google avatar lands on the profile if trigger missed it.
      const meta = data.user.user_metadata ?? {};
      const picture =
        (typeof meta.avatar_url === "string" && meta.avatar_url) ||
        (typeof meta.picture === "string" && meta.picture) ||
        null;
      const fullName =
        (typeof meta.full_name === "string" && meta.full_name) ||
        (typeof meta.name === "string" && meta.name) ||
        null;

      if (picture || fullName) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("avatar_url, full_name, onboarding_completed")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profile) {
          const patch: { avatar_url?: string; full_name?: string } = {};
          if (!profile.avatar_url && picture) patch.avatar_url = picture;
          if (fullName && (!profile.full_name || profile.full_name.startsWith("user_"))) {
            patch.full_name = fullName;
          }
          if (Object.keys(patch).length) {
            await supabase.from("profiles").update(patch).eq("id", data.user.id);
          }

          const destination = !profile.onboarding_completed ? "/profile-setup" : next;
          return NextResponse.redirect(`${origin}${destination}`);
        }
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed")
        .eq("id", data.user.id)
        .maybeSingle();

      const destination = profile && !profile.onboarding_completed ? "/profile-setup" : next;
      return NextResponse.redirect(`${origin}${destination}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
