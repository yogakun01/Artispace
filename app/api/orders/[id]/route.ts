import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    const { id } = params;

    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];
    
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized: Missing Token" }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ success: false, error: "Unauthorized: Invalid Token" }, { status: 401 });
    }

    const supabaseUserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: order, error: orderError } = await supabaseUserClient
      .from("orders")
      .select(`
        *,
        client:profiles!client_id (id, full_name, role),
        designer:designers!designer_id (
          id, user_id,
          profile:profiles!designers_user_id_fkey (id, full_name, role)
        )
      `)
      .eq("id", id)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ success: false, error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    // Verify ownership
    const isClient = order.client_id === user.id;
    const designerUserId = Array.isArray(order.designer) ? order.designer[0]?.user_id : order.designer?.user_id;
    const isDesigner = designerUserId === user.id;

    if (!isClient && !isDesigner) {
      return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 403 });
    }

    // Inject role context for UI ease
    const orderData = { ...order, is_client: isClient, is_designer: isDesigner };

    return NextResponse.json({ success: true, data: orderData });
  } catch (error: any) {
    console.error("Get Order API Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
