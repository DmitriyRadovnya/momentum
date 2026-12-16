import { useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { TextField } from "../ui/FormFields";

type PasswordFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
  error?: string;
  hint?: string;
};

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <TextField type={visible ? "text" : "password"} className="pr-10" {...props} />
      {/* top-[25.5px] = высота label (13px × 1.5) + mb-1.5 (6px): кнопка совпадает с рядом инпута (h-10) */}
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        onMouseDown={(event) => event.preventDefault()}
        aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
        className="absolute right-1 top-[25.5px] flex h-10 w-8 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}