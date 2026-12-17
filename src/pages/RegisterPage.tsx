import { RegisterForm } from "../components/auth/RegisterForm";

export function RegisterPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Регистрация</h1>
        <p className="mt-0.5 text-sm text-muted">
          Создайте аккаунт Momentum за минуту
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
