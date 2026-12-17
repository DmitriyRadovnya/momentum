import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { Button } from "../ui/Button";
import { TextField } from "../ui/FormFields";
import { useToast } from "../ui/Toast";
import { mapAuthError, validateEmail } from "./validation";

export function ResetPasswordForm() {
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError);
    if (nextEmailError) return;

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin + "/update-password",
    });
    if (error) {
      const inline = mapAuthError(error.message);
      if (inline) setEmailError(inline);
      else
        toast.error(
          "Не удалось отправить письмо — проверьте соединение и попробуйте ещё раз"
        );
      setLoading(false);
      return;
    }
    setSentTo(email.trim());
    toast.success("Письмо отправлено");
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
            Мы отправили письмо со ссылкой для сброса пароля на{" "}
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
        id="reset-email"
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
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Отправляем…" : "Отправить письмо"}
      </Button>
      <p className="text-center text-sm text-muted">
        <Link to="/login" className="text-primary hover:underline">
          Вернуться ко входу
        </Link>
      </p>
    </form>
  );
}