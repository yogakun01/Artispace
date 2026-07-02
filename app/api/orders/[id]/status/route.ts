import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase"; // anon client — hanya untuk auth.getUser(token)
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  try {
    const params = await props.params;
    console.log("PUT /api/orders/[id]/status");
    console.log("params =", params);
    
    const { id } = params;
    const body = await req.json();
    const { status: newStatus, designer_notes } = body;

    if (!newStatus) {
      return NextResponse.json({ success: false, error: "Status baru wajib dikirim" }, { status: 400 });
    }

    const authHeader = req.headers.get("Authorization");
    const token = authHeader?.split(" ")[1];
    
    if (!token) {
      return NextResponse.json({ success: false, error: "Unauthorized: Missing Token" }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ success: false, error: "Unauthorized: Invalid Token" }, { status: 401 });
    }

    // Buat Supabase client dengan konteks JWT user saat ini agar RLS terpicu
    const supabaseUserClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    // Ambil order saat ini menggunakan authenticated client
    const { data: order, error: orderError } = await supabaseUserClient
      .from("orders")
      .select("*, designer:designers!designer_id(user_id)")
      .eq("id", id)
      .single();

    if (orderError || !order) {
      console.log("Order fetch error:", orderError); // Logging to help if it still fails
      return NextResponse.json({ success: false, error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    const designerObj = Array.isArray(order.designer) ? order.designer[0] : order.designer;
    const isClient = order.client_id === user.id;
    const isDesigner = designerObj?.user_id === user.id;

    if (!isClient && !isDesigner) {
      return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 403 });
    }

    const currentStatus = order.status;
    let allowedToUpdate = false;

    // --- STATE MACHINE VALIDATION ---
    if (isDesigner) {
      if (currentStatus === 'pending_designer_review' && (newStatus === 'accepted' || newStatus === 'rejected')) {
        allowedToUpdate = true;
      } else if ((currentStatus === 'in_progress' || currentStatus === 'revision_requested') && newStatus === 'submitted') {
        allowedToUpdate = true;
      }
    }

    if (isClient) {
      if (currentStatus === 'accepted' && newStatus === 'waiting_for_payment') {
        allowedToUpdate = true;
      } else if (currentStatus === 'submitted' && (newStatus === 'revision_requested' || newStatus === 'approved')) {
        allowedToUpdate = true;
      } else if (['pending_designer_review', 'accepted', 'waiting_for_payment'].includes(currentStatus) && newStatus === 'cancelled') {
        allowedToUpdate = true;
      }
    }

    if (!allowedToUpdate) {
      return NextResponse.json({ 
        success: false, 
        error: `Transisi status tidak valid dari '${currentStatus}' ke '${newStatus}' untuk role Anda.` 
      }, { status: 400 });
    }

    // Update the order
    const updatePayload: any = { status: newStatus };
    if (designer_notes !== undefined) {
      updatePayload.designer_notes = designer_notes;
    }


    const { error: updateError } = await supabaseUserClient
      .from("orders")
      .update(updatePayload)
      .eq("id", id);

    if (updateError) throw updateError;

    if (newStatus === 'accepted') {
      const { data: existingProject } = await supabaseAdmin
        .from("projects")
        .select("id")
        .eq("order_id", id)
        .maybeSingle();
        
      if (!existingProject) {
        const title = order.brief_snapshot?.title || "Proyek Baru";
        const { error: insertProjectError } = await supabaseAdmin
          .from("projects")
          .insert({
            client_id: order.client_id,
            designer_id: order.designer_id,
            order_id: id,
            title: title,
            status: 'active'
          });
          
        if (insertProjectError) {
          console.error("Gagal membuat project saat menerima order:", insertProjectError);
        }
      }
    }

    // NOTE: Creation of Project when paid will be handled by the webhook endpoint that processes Midtrans payments.
    // However, as per new architectural requirements, project is created upon 'accepted'.


    return NextResponse.json({ success: true, message: "Status pesanan diperbarui" });
  } catch (error: any) {
    console.error("Update Order Status Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

