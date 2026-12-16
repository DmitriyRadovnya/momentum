import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { subscribeToasts } from "./toastBus";

type ToastVariant = "success" | "error";

type ToastItem = {
  id: number;
  variant: ToastVariant;
  message: string;
};

type ToastApi = {
  success: (message: string) => void;
  error: (message: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

const AUTO_CLOSE_MS = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((variant: ToastVariant, message: string) => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, variant, message }]);
  }, []);

  useEffect(
    () => subscribeToasts((toast) => show(toast.variant, toast.message)),
    [show]
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => show("success", message),
      error: (message) => show("error", message),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toasts.length > 0 &&
        createPortal(
          // z-[60]: тосты должны быть выше оверлея Modal (z-50)
          <div className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-4 sm:items-end">
            {toasts.map((toast) => (
              <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
            ))}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast должен вызываться внутри <ToastProvider>");
  }
  return context;
}

type ToastProps = {
  toast: ToastItem;
  onDismiss: (id: number) => void;
};

function Toast({ toast, onDismiss }: ToastProps) {
  const [shown, setShown] = useState(false);
  const isSuccess = toast.variant === "success";
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    const timer = setTimeout(() => onDismiss(toast.id), AUTO_CLOSE_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [toast.id, onDismiss]);

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-card transition-all duration-200 ${
        shown ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
      }`}
    >
      <Icon
        size={18}
        className={`shrink-0 ${isSuccess ? "text-success" : "text-danger"}`}
      />
      <p className="flex-1 text-sm text-ink">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Закрыть"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-btn text-muted transition-colors hover:bg-bg hover:text-ink"
      >
        <X size={14} />
      </button>
    </div>
  );
}