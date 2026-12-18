import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm";
};
export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:pointer-events-none disabled:opacity-60",
        variant === "default" && "bg-teal-700 text-white hover:bg-teal-800",
        variant === "outline" &&
          "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50",
        variant === "secondary" &&
          "bg-slate-100 text-slate-800 hover:bg-slate-200",
        size === "default" ? "h-11 px-5 text-sm" : "h-9 px-3 text-xs",
        className,
      )}
      {...props}
    />
  );
}
