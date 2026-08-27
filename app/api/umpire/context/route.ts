import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getMatchContext } from "@/lib/umpire/context";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const matchId = searchParams.get("matchId");
  if (!matchId) return NextResponse.json({ error: "matchId is required" }, { status: 400 });

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const context = await getMatchContext(supabase, matchId);
  if (!context) return NextResponse.json({ error: "Match not found" }, { status: 404 });

  return NextResponse.json(context);
}
