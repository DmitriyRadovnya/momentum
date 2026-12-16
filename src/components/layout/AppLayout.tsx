import { Outlet } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { retrySync } from "../../store/syncSlice";

export function AppLayout() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.sync.status);

  return (
    <div className="min-h-dvh bg-bg text-ink">
      <Sidebar />
      <TopBar />
      <main className="pb-24 lg:pl-[260px] lg:pb-8">
        <div className="mx-auto w-full max-w-[1200px] p-4 lg:p-8">
          {status === "loading" ? (
            <div
              role="status"
              aria-label="Загрузка данных"
              className="flex min-h-[50vh] items-center justify-center"
            >
              <Loader2 size={32} className="animate-spin text-muted" />
            </div>
          ) : status === "error" ? (
            <EmptyState
              icon={AlertCircle}
              title="Не удалось загрузить данные"
              text="Проверьте соединение и попробуйте ещё раз."
              action={
                <Button onClick={() => dispatch(retrySync())}>Повторить</Button>
              }
            />
          ) : (
            <Outlet />
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
