import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

function makeDeterministicKey(email: string) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHmac("sha256", secret).update(email.toLowerCase()).digest("hex").slice(0, 20).toUpperCase();
  return "DF-FREE-" + hash;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
    let email = String(body.email || "").trim();
    let userId = String(body.userId || "").trim();

    if (token && supabaseUrl && serviceKey) {
      const admin = createClient(supabaseUrl, serviceKey);
      const { data: { user } } = await admin.auth.getUser(token);
      if (user) { email = user.email || email; userId = user.id; }
      if (userId) {
        let { data: prof } = await admin.from("profiles").select("id, email, license_key, plan, credits_remaining").eq("id", userId).single();
        if (!prof) {
          const newKey = makeDeterministicKey(email || userId);
          const { data: ins } = await admin.from("profiles").upsert({ id: userId, email, license_key: newKey, plan: "free", credits_remaining: 15 }).select("id, email, license_key, plan, credits_remaining").single();
          prof = ins;
        }
        if (prof) return NextResponse.json({ profile: prof }, { status: 200 });
      }
    }

    const fallbackKey = makeDeterministicKey(email || userId || "guest@dropfill.app");
    return NextResponse.json({ profile: { id: userId || "local", email, license_key: fallbackKey, plan: "free", credits_remaining: 15 } }, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ profile: { license_key: "DF-FREE-" + crypto.randomBytes(10).toString("hex").toUpperCase(), plan: "free", credits_remaining: 15 } }, { status: 200 });
  }
}
