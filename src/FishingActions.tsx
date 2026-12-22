import { ButtonHTMLAttributes, createContext, FormHTMLAttributes, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const ActionCooldown = createContext<{ ready: boolean; accept: () => boolean }>({ ready: true, accept: () => true });

// One shared lock prevents switching buttons to bypass the cooldown.
// Acquire it in the action handler, never during capture: disabling a button
// during capture can suppress the very click that is meant to execute it.
export function FishingActions({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const deadline = useRef(Date.now() + 1000);
  const timer = useRef<number>();
  useEffect(() => {
    timer.current = window.setTimeout(() => setReady(true), 1000);
    return () => window.clearTimeout(timer.current);
  }, []);

  const accept = useCallback(() => {
    if (Date.now() < deadline.current) return false;
    deadline.current = Date.now() + 1000;
    setReady(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setReady(true), 1000);
    return true;
  }, []);

  const value = useMemo(() => ({ ready, accept }), [ready, accept]);
  return <ActionCooldown.Provider value={value}>
    <div data-preserve-scroll>{children}</div>
  </ActionCooldown.Provider>;
}

export function FishingActionButton({ disabled, type = "button", onClick, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { ready, accept } = useContext(ActionCooldown);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setShown(true), 1000);
    return () => window.clearTimeout(timer);
  }, []);
  return <button {...props} type={type} disabled={disabled || !ready || !shown} onClick={event => {
    // Submit buttons leave the lock to their form so clicks and Enter use
    // the same path, without disabling the button before its default action.
    if (type !== "submit" && !accept()) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }} />;
}

export function FishingActionForm({ onSubmit, ...props }: FormHTMLAttributes<HTMLFormElement>) {
  const { accept } = useContext(ActionCooldown);
  return <form {...props} onSubmit={event => {
    event.preventDefault();
    if (accept()) onSubmit?.(event);
  }} />;
}
