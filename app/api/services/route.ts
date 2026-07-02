import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const supabaseUserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: designer } = await supabaseUserClient.from("designers").select("id").eq("user_id", user.id).single();
    if (!designer) return NextResponse.json({ success: false, error: "Not a designer" }, { status: 403 });

    const { data: services, error } = await supabaseUserClient
      .from("service_packages")
      .select("*")
      .eq("designer_id", designer.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    
    return NextResponse.json({ success: true, data: services });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    const supabaseUserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: designer } = await supabaseUserClient.from("designers").select("id").eq("user_id", user.id).single();
    if (!designer) return NextResponse.json({ success: false, error: "Not a designer" }, { status: 403 });

    const parsedPrice = parseFloat(body.price.toString().replace(/[^0-9.]/g, '')) || 0;
    console.log("[POST /api/services] Insert payload:", {
      designer_id: designer.id,
      service_name: body.service_name,
      category: body.category,
      price: parsedPrice,
      min_price: parsedPrice,
      max_price: parsedPrice,
      delivery_time: parseInt(body.delivery_time) || null,
      is_active: body.is_active ?? true,
    });

    const { error } = await supabaseUserClient.from("service_packages").insert({
      designer_id: designer.id,
      service_name: body.service_name,
      category: body.category,
      description: body.description || null,
      price: parsedPrice,
      min_price: parsedPrice,   // required NOT NULL — mirrors price
      max_price: parsedPrice,   // required NOT NULL — mirrors price
      delivery_time: parseInt(body.delivery_time) || null,
      is_active: body.is_active ?? true,
    });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
