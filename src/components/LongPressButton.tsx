import { useEffect, useRef, type ReactNode } from "react";

const HOLD_MS = 800;

interface Props {
  className: string;
  onLongPress(): void;
  onShortPress(): void;
  children: ReactNode;
}

export function LongPressButton({ className, onLongPress, onShortPress, children }: Props) {
  const timer = useRef<number>(undefined);
  const fired = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);

  return (
    <button
      className={`${className} long-press`}
      onPointerDown={() => {
        fired.current = false;
        stop();
        timer.current = window.setTimeout(() => {
          fired.current = true;
          onLongPress();
        }, HOLD_MS);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      onClick={(event) => {
        // 鍵盤與螢幕報讀器無法長按，直接開啟；後面仍有家長驗證
        if (event.detail === 0) onLongPress();
        else if (!fired.current) onShortPress();
      }}
    >
      {children}
    </button>
  );
}
