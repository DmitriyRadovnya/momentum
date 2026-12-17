import { LoginForm } from "../components/auth/LoginForm";

export function LoginPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Вход</h1>
        <p className="mt-0.5 text-sm text-muted">Рады видеть вас снова</p>
      </div>
      <LoginForm />
    </div>
  );
}
