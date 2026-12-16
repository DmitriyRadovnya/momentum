import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../../store/hooks";

export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useAppSelector((state) => state.auth.status);

  if (status === "loading") return null;
  if (status === "anonymous") return <Navigate to="/login" replace />;
  return <>{children}</>;
}
