"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface UserProfile {
  id: string;
  fullName: string;
  role: "client" | "designer";
  email: string;
}

/**
 * Shared hook to fetch the currently logged-in user's profile (name + role)
 * from Supabase. Redirects to /login when there is no active session.
 */
export function useUserProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", user.id)
        .single();

      let profileData = data;

      // Auto-heal missing profile (jika trigger Supabase sempat gagal di masa lalu)
      if (!profileData) {
        const { data: newProfile, error: insertError } = await supabase
          .from("profiles")
          .insert({
            id: user.id,
            full_name: user.user_metadata?.full_name || "Pengguna",
            role: user.user_metadata?.role || "client",
            email: user.email || `user-${user.id}@artispace.dummy`,
          })
          .select("full_name, role")
          .single();

        if (!insertError && newProfile) {
          profileData = newProfile;
        }
      }

      setProfile({
        id: user.id,
        fullName: profileData?.full_name ?? "Pengguna",
        role: profileData?.role === "designer" ? "designer" : "client",
        email: user.email ?? "",
      });
      setLoading(false);
    };

    load();
  }, [router]);

  return { profile, loading };
}
