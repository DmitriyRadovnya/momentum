import { UpdatePasswordForm } from "../components/auth/UpdatePasswordForm";

export function UpdatePasswordPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Новый пароль</h1>
        <p className="mt-0.5 text-sm text-muted">
          Придумайте новый пароль для входа в Momentum
        </p>
      </div>
      <UpdatePasswordForm />
    </div>
  );
}