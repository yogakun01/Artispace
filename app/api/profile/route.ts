import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export async function PUT(req: NextRequest) {
  const requestId = Math.random().toString(36).slice(2, 8).toUpperCase();
  const log = (msg: string) => console.log(`[PUT /api/profile][${requestId}] ${msg}`);
  const logError = (msg: string) => console.error(`[PUT /api/profile][${requestId}] ❌ ${msg}`);

  try {
    log("Request diterima");
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
      logError("Authorization header tidak ada atau tidak mengandung Bearer token");
      return NextResponse.json({ success: false, error: "Unauthorized: Missing Token" }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      logError(`Auth gagal: ${authError?.message ?? "user null"}`);
      return NextResponse.json({ success: false, error: "Unauthorized: Invalid Token" }, { status: 401 });
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      logError("Body bukan JSON valid");
      return NextResponse.json({ success: false, error: "Request body tidak valid" }, { status: 400 });
    }

    const { name, specialty, bio, skills, rate, location } = body;
    log(`Payload: name=${name}, specialty=${specialty}, bio=${bio?.substring(0, 20)}..., rate=${rate}, location=${location}`);

    // Create user client to respect RLS
    const supabaseUserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    // 1. Update profiles table
    log(`Mengupdate tabel profiles untuk id=${user.id}`);
    const { error: profileError } = await supabaseUserClient
      .from("profiles")
      .update({
        full_name: name,
        bio: bio,
        location: location
      })
      .eq("id", user.id);

    if (profileError) {
      logError(`Gagal update profiles: ${profileError.message}`);
      return NextResponse.json({ success: false, error: `Gagal update profil utama: ${profileError.message}` }, { status: 500 });
    }

    // 2. Check if user is designer, then update designers table
    const { data: profile } = await supabaseUserClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role === "designer") {
      log(`Mengupdate tabel designers untuk user_id=${user.id}`);
      
      const parsedRate = rate ? parseFloat(rate.toString().replace(/[^0-9]/g, '')) : null;
      const parsedSkills = typeof skills === 'string' 
        ? skills.split(',').map(s => s.trim()).filter(s => s) 
        : (Array.isArray(skills) ? skills : []);

      const { error: designerError } = await supabaseUserClient
        .from("designers")
        .update({
          specialty: specialty,
          hourly_rate: parsedRate,
          skills: parsedSkills
        })
        .eq("user_id", user.id);

      if (designerError) {
        logError(`Gagal update designers: ${designerError.message}`);
        return NextResponse.json({ success: false, error: `Gagal update info desainer: ${designerError.message}` }, { status: 500 });
      }
    }

    log("Berhasil update profil");
    return NextResponse.json({ success: true, message: "Profil berhasil diperbarui" });

  } catch (error: any) {
    logError(`Catch Error: ${error.message}`);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
