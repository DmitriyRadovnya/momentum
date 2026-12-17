import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CircleAlert, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAppSelector } from "../../store/hooks";
import { Button } from "../ui/Button";
import { useToast } from "../ui/Toast";
import { PasswordField } from "./PasswordField";
import {
  mapAuthError,
  PASSWORD_HINT,
  validatePassword,
  validatePasswordRepeat,
} from "./validation";

export function UpdatePasswordForm() {
  const toast = useToast();
  const navigate = useNavigate();
  const status = useAppSelector((state) => state.auth.status);
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [passwordError, setPasswordError] = useState<string>();
  const [repeatError, setRepeatError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextPasswordError = validatePassword(password);
    const nextRepeatError = validatePasswordRepeat(password, repeat);
    setPasswordError(nextPasswordError);
    setRepeatError(nextRepeatError);
    if (nextPasswordError || nextRepeatError) return;

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      const inline = mapAuthError(error.message);
      if (inline) setPasswordError(inline);
      else
        toast.error(
          "Не удалось обновить пароль — проверьте соединение и попробуйте ещё раз"
        );
      setLoading(false);
      return;
    }
    toast.success("Пароль обновлён");
    navigate("/today");
    // loading не сбрасываем: форма размонтируется после редиректа
  };

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <Loader2 size={20} className="animate-spin text-muted" />
        <p className="text-sm text-muted">Проверяем ссылку…</p>
      </div>
    );
  }

  if (status === "anonymous") {
    return (
      <div className="space-y-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-btn bg-danger/15 text-danger">
            <CircleAlert size={20} />
          </span>
          <h2 className="text-lg font-semibold">
            Ссылка недействительна или устарела
          </h2>
          <p className="text-sm text-muted">
            Запросите новое письмо для сброса пароля
          </p>
        </div>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => navigate("/reset-password")}
        >
          Запросить новую
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={submit} noValidate>
      <PasswordField
        label="Новый пароль"
        id="update-password"
        autoComplete="new-password"
        placeholder="Придумайте новый пароль"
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
        id="update-repeat"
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
        {loading ? "Сохраняем…" : "Сохранить пароль"}
      </Button>
    </form>
  );
}