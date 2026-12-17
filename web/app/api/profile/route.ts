import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export async function POST(req: Request) {
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!token || !supabaseUrl || !serviceKey) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const admin = createClient(supabaseUrl, serviceKey);
    const { data: { user }, error: uErr } = await admin.auth.getUser(token);
    if (uErr || !user) return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    let { data: prof } = await admin.from("profiles").select("id, email, license_key, plan, credits_remaining").eq("id", user.id).single();
    if (!prof) {
      const newKey = "DF-FREE-" + crypto.randomBytes(12).toString("hex").toUpperCase();
      const { data: ins, error: iErr } = await admin.from("profiles").insert({ id: user.id, email: user.email, license_key: newKey, plan: "free", credits_remaining: 15 }).select("id, email, license_key, plan, credits_remaining").single();
      if (iErr) return NextResponse.json({ error: iErr.message }, { status: 500 });
      prof = ins;
    }
    return NextResponse.json({ profile: prof }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
