import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { Button } from "../ui/Button";
import { TextField } from "../ui/FormFields";
import { useToast } from "../ui/Toast";
import { GoogleButton } from "./GoogleButton";
import { PasswordField } from "./PasswordField";
import {
  mapAuthError,
  PASSWORD_HINT,
  validateEmail,
  validatePassword,
  validatePasswordRepeat,
} from "./validation";

export function RegisterForm() {
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();
  const [repeatError, setRepeatError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);
    const nextRepeatError = validatePasswordRepeat(password, repeat);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setRepeatError(nextRepeatError);
    if (nextEmailError || nextPasswordError || nextRepeatError) return;

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // ссылка подтверждения вернётся на тот origin, где зарегистрировались (localhost или прод)
      options: { emailRedirectTo: window.location.origin + "/today" },
    });
    if (error) {
      const inline = mapAuthError(error.message);
      if (inline) setEmailError(inline);
      else
        toast.error(
          "Не удалось создать аккаунт — проверьте соединение и попробуйте ещё раз"
        );
      setLoading(false);
      return;
    }
    // email confirmation включён: session === null, пока пользователь не подтвердил почту
    if (!data.session) {
      setSentTo(email.trim());
      toast.success("Письмо отправлено");
    } else {
      toast.success("Аккаунт создан");
    }
    setLoading(false);
  };

  if (sentTo) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-btn bg-success/15 text-success">
            <MailCheck size={20} />
          </span>
          <h2 className="text-lg font-semibold">Проверьте почту</h2>
          <p className="text-sm text-muted">
            Мы отправили письмо со ссылкой для подтверждения на{" "}
            <span className="text-ink">{sentTo}</span>
          </p>
        </div>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => navigate("/login")}
        >
          Вернуться ко входу
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={submit} noValidate>
      <TextField
        label="Email"
        id="register-email"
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
      <PasswordField
        label="Пароль"
        id="register-password"
        autoComplete="new-password"
        placeholder="Придумайте пароль"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setPasswordError(undefined);
        }}
        onBlur={() => setPasswordError(validatePassword(password))}
        error={passwordError}
        hint={PASSWORD_HINT}
        disabled={loading}
      />
      <PasswordField
        label="Повторите пароль"
        id="register-repeat"
        autoComplete="new-password"
        placeholder="Ещё раз"
        value={repeat}
        onChange={(event) => {
          setRepeat(event.target.value);
          setRepeatError(undefined);
        }}
        onBlur={() => setRepeatError(validatePasswordRepeat(password, repeat))}
        error={repeatError}
        disabled={loading}
      />
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Создаём…" : "Создать аккаунт"}
      </Button>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs text-muted">или</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <GoogleButton disabled={loading} />
      <p className="text-center text-sm text-muted">
        Уже есть аккаунт?{" "}
        <Link to="/login" className="text-primary hover:underline">
          Войти
        </Link>
      </p>
    </form>
  );
}
