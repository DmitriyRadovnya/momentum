import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { AuthLayout } from "./components/layout/AuthLayout";
import { RequireAuth } from "./components/auth/RequireAuth";
import { useAppSelector } from "./store/hooks";
import { TodayPage } from "./pages/TodayPage";
import { FinancePage } from "./pages/FinancePage";
import { HabitsPage } from "./pages/HabitsPage";
import { JournalPage } from "./pages/JournalPage";
import { JournalEntryPage } from "./pages/JournalEntryPage";
import { SettingsPage } from "./pages/SettingsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { UpdatePasswordPage } from "./pages/UpdatePasswordPage";

function GuestLayout() {
  const status = useAppSelector((state) => state.auth.status);
  if (status === "authenticated") return <Navigate to="/today" replace />;
  return <AuthLayout />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>
        {/* recovery-сессия из письма делает пользователя authenticated — вне GuestLayout (редиректит) и RequireAuth */}
        <Route element={<AuthLayout />}>
          <Route path="/update-password" element={<UpdatePasswordPage />} />
        </Route>
        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/today" replace />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/journal/:id" element={<JournalEntryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/today" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
