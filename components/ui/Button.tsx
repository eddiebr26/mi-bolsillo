import { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variants: Record<ButtonVariant, string> = {
  primary: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
  secondary: "bg-white text-slate-950 hover:bg-slate-100",
  ghost: "bg-white/10 text-white hover:bg-white/15",
  danger: "bg-red-400 text-slate-950 hover:bg-red-300",
};

export function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-2xl px-5 py-4 font-black transition ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
