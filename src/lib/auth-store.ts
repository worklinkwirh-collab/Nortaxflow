// Cloud-backed admin auth (Supabase). Same hook surface as the legacy localStorage version.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type AuthState = {
  authed: boolean;
  loading: boolean;
  isStaff: boolean;
  email: string | null;
};

export async function signInWithPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error?.message ?? null;
}

export async function signUpWithPassword(email: string, password: string) {
  const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/admin` : undefined;
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: redirectTo },
  });
  return error?.message ?? null;
}

export async function logout() {
  await supabase.auth.signOut();
}

async function fetchIsStaff(userId: string): Promise<boolean> {
  // Retry once with a short delay to handle the race where the
  // handle_new_user trigger hasn't yet inserted the admin role for
  // a brand-new signup.
  for (let attempt = 0; attempt < 2; attempt++) {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (!error && data && data.some((r) => r.role === "admin" || r.role === "agent")) {
      return true;
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
  }
  return false;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({ authed: false, loading: true, isStaff: false, email: null });

  useEffect(() => {
    let active = true;

    const apply = async (userId: string | null, email: string | null) => {
      if (!userId) {
        if (active) setState({ authed: false, loading: false, isStaff: false, email: null });
        return;
      }
      // optimistic: mark authed immediately; resolve staff role asynchronously
      if (active) setState((s) => ({ ...s, authed: true, loading: false, email }));
      const staff = await fetchIsStaff(userId);
      if (active) setState({ authed: true, loading: false, isStaff: staff, email });
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      apply(session?.user?.id ?? null, session?.user?.email ?? null);
    });

    supabase.auth.getSession().then(({ data }) => {
      apply(data.session?.user?.id ?? null, data.session?.user?.email ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
