import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { Button } from "../ui/Button";
import { TextField } from "../ui/FormFields";
import { useToast } from "../ui/Toast";
import { GoogleButton } from "./GoogleButton";
import { PasswordField } from "./PasswordField";
import { mapAuthError, validateEmail } from "./validation";

export function LoginForm() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextEmailError = validateEmail(email);
    // при входе проверяем только непустоту: политика пароля — граница регистрации/смены
    const nextPasswordError = password ? undefined : "Введите пароль";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) return;

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      const inline = mapAuthError(error.message);
      if (inline) setEmailError(inline);
      else toast.error("Не удалось войти — проверьте соединение и попробуйте ещё раз");
      setLoading(false);
      return;
    }
    toast.success("С возвращением!");
    // loading не сбрасываем: редирект произойдёт через смену сессии (startSessionSync)
  };

  return (
    <form className="space-y-4" onSubmit={submit} noValidate>
      <TextField
        label="Email"
        id="login-email"
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          setEmailError(undefined);
        }}
        onBlur={() => setEmailError(validateEmail(email))}
        error={emailError}
        disabled={loading}
      />
      <div>
        <PasswordField
          label="Пароль"
          id="login-password"
          autoComplete="current-password"
          placeholder="Ваш пароль"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setPasswordError(undefined);
          }}
          onBlur={() => setPasswordError(password ? undefined : "Введите пароль")}
          error={passwordError}
          disabled={loading}
        />
        <div className="mt-1.5 text-right">
          <Link
            to="/reset-password"
            className="text-[13px] text-primary hover:underline"
          >
            Забыли пароль?
          </Link>
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Входим…" : "Войти"}
      </Button>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs text-muted">или</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <GoogleButton disabled={loading} />
      <p className="text-center text-sm text-muted">
        Нет аккаунта?{" "}
        <Link to="/register" className="text-primary hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </form>
  );
}
