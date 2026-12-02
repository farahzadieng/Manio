import { useLayoutEffect, useRef, type ReactNode } from "react";

export function Modal({
  label,
  className = "",
  initialFocus,
  opener,
  dismissOnBackdrop = false,
  onDismiss,
  children,
}: {
  label: string;
  className?: string;
  initialFocus?: string;
  opener?: HTMLElement | null;
  dismissOnBackdrop?: boolean;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previousFocus = opener ?? document.activeElement;
    dialog.showModal();
    if (initialFocus)
      dialog
        .querySelector<HTMLElement>(initialFocus)
        ?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus({ preventScroll: true });
    };
  }, [initialFocus, opener]);

  return (
    <dialog
      ref={ref}
      className={`modal native-modal ${className}`}
      aria-label={label}
      onClick={(event) => {
        if (!dismissOnBackdrop || event.target !== event.currentTarget) return;
        const { left, right, top, bottom } =
          event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < left ||
          event.clientX > right ||
          event.clientY < top ||
          event.clientY > bottom
        ) {
          event.preventDefault();
          onDismiss();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
      }}
    >
      {children}
    </dialog>
  );
}
