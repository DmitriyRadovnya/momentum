import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { BottomNav } from "./BottomNav";

export function AppLayout() {
  return (
    <div className="min-h-dvh bg-bg text-ink">
      <Sidebar />
      <TopBar />
      <main className="pb-24 lg:pl-[260px] lg:pb-8">
        <div className="mx-auto w-full max-w-[1200px] p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}