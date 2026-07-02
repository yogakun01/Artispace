import { supabase } from "@/lib/supabase";
import DesignerProfileClient from "./DesignerProfileClient";

export const metadata = {
  title: "Designer Profile - Artispace",
};

export default async function DesignerProfilePage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ briefId?: string }>
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const designerId = resolvedParams.id;
  const briefId = resolvedSearchParams.briefId || null;

  // Fetch data on the server
  const { data: designer } = await supabase
    .from("designers")
    .select(`*, profile:profiles!user_id (id, full_name, bio, location)`)
    .eq("id", designerId)
    .single();

  const { data: sData } = await supabase
    .from("service_packages")
    .select("*")
    .eq("designer_id", designerId)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  const services = sData ?? [];

  const { data: portfolios } = await supabase
    .from("portfolios")
    .select("*")
    .eq("designer_id", designerId);

  return (
    <DesignerProfileClient 
      designer={designer}
      services={services}
      portfolios={portfolios || []}
      briefId={briefId}
      designerId={designerId}
    />
  );
}
