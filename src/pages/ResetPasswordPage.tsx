import { ResetPasswordForm } from "../components/auth/ResetPasswordForm";

export function ResetPasswordPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Сброс пароля</h1>
        <p className="mt-0.5 text-sm text-muted">
          Отправим ссылку для восстановления на вашу почту
        </p>
      </div>
      <ResetPasswordForm />
    </div>
  );
}