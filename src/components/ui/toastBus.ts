type BusToast = {
  variant: "success" | "error";
  message: string;
};

type ToastListener = (toast: BusToast) => void;

const listeners = new Set<ToastListener>();

export function emitToast(toast: BusToast): void {
  listeners.forEach((listener) => listener(toast));
}

export function subscribeToasts(listener: ToastListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
