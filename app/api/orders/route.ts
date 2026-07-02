import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const requestId = Math.random().toString(36).slice(2, 8).toUpperCase();
  const fs = require('fs');
  const log = (msg: string) => {
    console.log(`[POST /api/orders][${requestId}] ${msg}`);
    fs.appendFileSync('order-debug.log', `[POST /api/orders][${requestId}] ${msg}\n`);
  };
  const logError = (msg: string) => {
    console.error(`[POST /api/orders][${requestId}] ❌ ${msg}`);
    fs.appendFileSync('order-debug.log', `[POST /api/orders][${requestId}] ❌ ${msg}\n`);
  };

  log("Request diterima");

  try {
    // 1. Parse body
    let body: any;
    try {
      body = await req.json();
    } catch {
      logError("Body bukan JSON valid");
      return NextResponse.json({ success: false, error: "Request body tidak valid" }, { status: 400 });
    }

    const { brief_id, service_package_id, designer_id: payload_designer_id } = body;
    log(`Payload: brief_id=${brief_id} service_package_id=${service_package_id} designer_id_from_payload=${payload_designer_id}`);

    if (!brief_id || !service_package_id) {
      logError(`Field kurang — brief_id=${brief_id} service_package_id=${service_package_id}`);
      return NextResponse.json(
        { success: false, error: `Field kurang: ${!brief_id ? "brief_id" : ""} ${!service_package_id ? "service_package_id" : ""}`.trim() },
        { status: 400 }
      );
    }

    // 2. Auth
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
    const client_id = user.id;
    log(`Auth OK — user=${user.email} (${client_id})`);

    // 3. Fetch brief
    const { data: brief, error: briefError } = await supabase
      .from("briefs")
      .select("*")
      .eq("id", brief_id)
      .single();

    if (briefError) {
      logError(`Brief fetch error: ${briefError.message} (code: ${briefError.code})`);
      return NextResponse.json({ success: false, error: `Brief tidak ditemukan: ${briefError.message}` }, { status: 404 });
    }
    if (!brief) {
      logError(`Brief ${brief_id} tidak ada di database`);
      return NextResponse.json({ success: false, error: "Brief tidak ditemukan" }, { status: 404 });
    }
    if (brief.client_id !== client_id) {
      logError(`Ownership mismatch: brief.client_id=${brief.client_id} user.id=${client_id}`);
      return NextResponse.json({ success: false, error: "Akses ditolak: brief bukan milik Anda" }, { status: 403 });
    }
    log(`Brief OK — "${brief.title}"`);

    // 4. Fetch service package
    const { data: service, error: serviceError } = await supabase
      .from("service_packages")
      .select("*, designer:designers(id, user_id)")
      .eq("id", service_package_id)
      .single();

    if (serviceError) {
      logError(`Service fetch error: ${serviceError.message} (code: ${serviceError.code})`);
      return NextResponse.json({ success: false, error: `Layanan tidak ditemukan: ${serviceError.message}` }, { status: 404 });
    }
    if (!service) {
      logError(`Service ${service_package_id} tidak ada di database`);
      return NextResponse.json({ success: false, error: "Layanan tidak ditemukan" }, { status: 404 });
    }

    const designerObj = Array.isArray(service.designer) ? service.designer[0] : service.designer;
    if (!designerObj) {
      logError(`Relasi designer kosong untuk service ${service_package_id}`);
      return NextResponse.json({ success: false, error: "Desainer untuk layanan ini tidak ditemukan" }, { status: 404 });
    }

    const designer_id = designerObj.id;
    const agreed_price = service.price ?? service.min_price ?? 0;
    log(`Service OK — "${service.service_name}" designer_id=${designer_id} harga=${agreed_price}`);

    // 5. Create order (via user's JWT so RLS is enforced)
    const supabaseUserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const orderPayload = {
      client_id,
      designer_id,
      service_package_id,
      brief_id,
      brief_snapshot: brief,
      service_snapshot: service,
      agreed_price,
      status: "pending_designer_review",
    };
    log(`Menyimpan order ke DB: ${JSON.stringify({ client_id, designer_id, service_package_id, brief_id, agreed_price })}`);

    const { data: order, error: orderError } = await supabaseUserClient
      .from("orders")
      .insert(orderPayload)
      .select("id")
      .single();

    if (orderError) {
      logError(`Order insert error: ${orderError.message} (code: ${orderError.code})`);
      logError(`Detail: ${JSON.stringify(orderError)}`);
      return NextResponse.json(
        { success: false, error: `Gagal menyimpan order: ${orderError.message}` },
        { status: 500 }
      );
    }

    log(`Order berhasil dibuat: id=${order.id}`);

    // 6. Update brief status
    const { error: briefUpdateError } = await supabase
      .from("briefs")
      .update({ status: "matched" })
      .eq("id", brief_id);

    if (briefUpdateError) {
      log(`WARN: Gagal update brief status: ${briefUpdateError.message} (order tetap berhasil)`);
    } else {
      log(`Brief status diupdate ke 'matched'`);
    }

    return NextResponse.json({ success: true, data: order });

  } catch (error: any) {
    logError(`UNCAUGHT EXCEPTION: ${error?.message ?? String(error)}`);
    logError(`Stack: ${error?.stack}`);
    return NextResponse.json({ success: false, error: error?.message ?? "Internal Server Error" }, { status: 500 });
  }
}
