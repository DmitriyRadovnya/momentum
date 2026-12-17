import type { Session } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import { setSession } from "./authSlice";
import type { AuthUser } from "./authSlice";
import type { store } from "../index";

function toAuthUser(session: Session | null): AuthUser | null {
  if (!session) return null;
  return { id: session.user.id, email: session.user.email ?? null };
}

export function startSessionSync(appStore: typeof store): () => void {
  void supabase.auth.getSession().then(({ data }) => {
    appStore.dispatch(setSession(toAuthUser(data.session)));
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    appStore.dispatch(setSession(toAuthUser(session)));
  });

  return () => subscription.unsubscribe();
}
