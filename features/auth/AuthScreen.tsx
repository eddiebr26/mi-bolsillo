"use client";

import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, Sparkles, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function AuthScreen() {
  const { signUpWithEmail, signInWithEmail, resetPassword, signInWithGoogle, error, clearError, isConfigured } = useAuth();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearError();
    setMessage(null);
    setIsSubmitting(true);

    try {
      if (mode === "signup") {
        await signUpWithEmail(email, password);
        setMessage("Cuenta creada. Bienvenida a Mi Bolsillo.");
      } else if (mode === "reset") {
        await resetPassword(email);
        setMessage("Revisa tu correo para recuperar la contraseña.");
      } else {
        await signInWithEmail(email, password);
      }
    } catch (authError) {
      setMessage(authError instanceof Error ? authError.message : "No se pudo completar la acción.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogle() {
    clearError();
    setMessage(null);
    setIsSubmitting(true);

    try {
      await signInWithGoogle();
    } catch (authError) {
      setMessage(authError instanceof Error ? authError.message : "No se pudo usar Google.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 py-8 text-white">
      <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-slate-900/80 p-6 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-sm font-medium text-emerald-300">Mi Bolsillo</p>
            <h1 className="text-2xl font-semibold text-white">Tu dinero, claro y protegido</h1>
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <div className="flex items-center gap-2">
            <Sparkles size={16} />
            <span>Accede a tu panel financiero y acompáñate con Bolsi.</span>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm text-slate-400" htmlFor="email">Correo</label>
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-3">
              <Mail size={18} className="text-slate-500" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@email.com"
                className="w-full bg-transparent text-sm text-white outline-none"
                required
              />
            </div>
          </div>

          {mode !== "reset" && (
            <div className="space-y-2">
              <label className="text-sm text-slate-400" htmlFor="password">Contraseña</label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-3">
                <Lock size={18} className="text-slate-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm text-white outline-none"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="text-slate-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !isConfigured}
            className="w-full rounded-2xl bg-emerald-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? "Procesando..."
              : mode === "signup"
                ? "Crear cuenta"
                : mode === "reset"
                  ? "Enviar enlace"
                  : "Iniciar sesión"}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              clearError();
              setMessage(null);
            }}
            className="text-emerald-300"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              clearError();
              setMessage(null);
            }}
            className="text-slate-400"
          >
            Crear cuenta
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("reset");
              clearError();
              setMessage(null);
            }}
            className="text-slate-400"
          >
            Recuperar contraseña
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={isSubmitting || !isConfigured}
          className="mt-4 w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continuar con Google
        </button>

        {(error || message) && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/70 p-3 text-sm text-slate-300">
            {error ?? message}
          </div>
        )}
      </div>
    </main>
  );
}
