"use client";
import { useState } from "react";
import { X } from "lucide-react";
export function ToastNotice({ message }: { message: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
      <button
        onClick={() => setOpen(false)}
        aria-label="Dismiss notification"
        style={{
          marginLeft: 14,
          border: 0,
          background: "transparent",
          color: "white",
          cursor: "pointer",
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
