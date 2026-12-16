const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  if (!EMAIL_RE.test(email.trim())) {
    return "Введите корректный email, например name@example.com";
  }
  return undefined;
}

// набор спецсимволов — ровно разрешённый Supabase (Password security guide)
const SYMBOL_RE = /[!@#$%^&*()_+\-=[\]{};':"\\|<>?,./`~]/;

export const PASSWORD_HINT =
  "Минимум 8 символов: латинские буквы обоих регистров, цифры и спецсимволы";

export function validatePassword(password: string): string | undefined {
  if (
    password.length < 8 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/\d/.test(password) ||
    !SYMBOL_RE.test(password)
  ) {
    return "Пароль: минимум 8 символов, латинские буквы обоих регистров, цифры и спецсимволы";
  }
  return undefined;
}

export function validatePasswordRepeat(
  password: string,
  repeat: string
): string | undefined {
  return password === repeat ? undefined : "Пароли не совпадают";
}

const SUPABASE_ERRORS_RU: Record<string, string> = {
  "Invalid login credentials": "Неверный email или пароль",
  "User already registered": "Этот email уже зарегистрирован",
  "Email not confirmed": "Email не подтверждён — проверьте почту",
  "Email rate limit exceeded": "Слишком много попыток — попробуйте позже",
  "New password should be different from the old password.":
    "Новый пароль должен отличаться от старого",
  "Auth session missing!": "Сессия истекла — запросите новую ссылку",
};

export function mapAuthError(message: string): string | undefined {
  // rate-limit письмо: Supabase подставляет в сообщение динамическое число секунд
  if (message.startsWith("For security purposes, you can only request this")) {
    return "Слишком много попыток — попробуйте позже";
  }
  if (message.startsWith("Password should")) {
    return "Пароль слишком слабый: минимум 8 символов, латинские буквы обоих регистров, цифры и спецсимволы";
  }
  return SUPABASE_ERRORS_RU[message];
}
