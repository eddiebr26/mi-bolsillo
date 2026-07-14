"use client";

import {
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

type AuthMode = "login" | "signup" | "reset";

const modeContent: Record<
  AuthMode,
  {
    title: string;
    description: string;
    submitLabel: string;
    loadingLabel: string;
  }
> = {
  login: {
    title: "Bienvenida de nuevo",
    description:
      "Inicia sesión para continuar administrando tus finanzas.",
    submitLabel: "Iniciar sesión",
    loadingLabel: "Iniciando sesión...",
  },
  signup: {
    title: "Crea tu cuenta",
    description:
      "Empieza a organizar tu dinero con Mi Bolsillo.",
    submitLabel: "Crear cuenta",
    loadingLabel: "Creando cuenta...",
  },
  reset: {
    title: "Recupera tu contraseña",
    description:
      "Te enviaremos un enlace para restablecer tu acceso.",
    submitLabel: "Enviar enlace",
    loadingLabel: "Enviando enlace...",
  },
};

export function AuthScreen() {
  const {
    signUpWithEmail,
    signInWithEmail,
    resetPassword,
    signInWithGoogle,
    error,
    clearError,
    isConfigured,
  } = useAuth();

  const [mode, setMode] =
    useState<AuthMode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(true);

  const [localError, setLocalError] =
    useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  const content = modeContent[mode];

  const passwordStrength = useMemo(() => {
    if (!password) {
      return 0;
    }

    let score = 0;

    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) {
      score += 1;
    }

    return score;
  }, [password]);

  function changeMode(
    nextMode: AuthMode
  ): void {
    setMode(nextMode);
    setPassword("");
    setShowPassword(false);
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
  }

  function validateForm(): string | null {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      return "Escribe tu correo electrónico.";
    }

    if (!isValidEmail(normalizedEmail)) {
      return "Escribe un correo electrónico válido.";
    }

    if (
      mode !== "reset" &&
      password.length < 6
    ) {
      return "La contraseña debe tener al menos 6 caracteres.";
    }

    return null;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    clearError();
    setLocalError(null);
    setSuccessMessage(null);

    const validationError =
      validateForm();

    if (validationError) {
      setLocalError(validationError);
      return;
    }

    if (!isConfigured) {
      setLocalError(
        "Firebase no está configurado correctamente."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const normalizedEmail = email
        .trim()
        .toLowerCase();

      if (mode === "signup") {
        await signUpWithEmail(
          normalizedEmail,
          password
        );

        setSuccessMessage(
          "Cuenta creada correctamente. Bienvenida a Mi Bolsillo."
        );

        return;
      }

      if (mode === "reset") {
        await resetPassword(
          normalizedEmail
        );

        setSuccessMessage(
          "Enviamos el enlace de recuperación. Revisa tu correo y la carpeta de spam."
        );

        return;
      }

      await signInWithEmail(
        normalizedEmail,
        password,
        rememberMe
      );
    } catch (authError) {
      setLocalError(
        translateAuthError(authError)
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogle(): Promise<void> {
    clearError();
    setLocalError(null);
    setSuccessMessage(null);

    if (!isConfigured) {
      setLocalError(
        "Firebase no está configurado correctamente."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await signInWithGoogle(
        rememberMe
      );
    } catch (authError) {
      setLocalError(
        translateAuthError(authError)
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const visibleError =
    localError ||
    (error
      ? translateAuthError(error)
      : null);

  const submitDisabled =
    isSubmitting ||
    !email.trim() ||
    (mode !== "reset" &&
      password.length < 6);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07111f] px-4 py-10 text-white">
      <div className="pointer-events-none absolute -left-28 top-10 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="pointer-events-none absolute -right-28 bottom-10 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />

      <section className="relative grid w-full max-w-5xl overflow-hidden rounded-[36px] border border-white/10 bg-[#0d1828]/95 shadow-2xl backdrop-blur lg:grid-cols-[1.05fr_0.95fr]">
        <div className="hidden border-r border-white/10 bg-gradient-to-br from-emerald-500/15 via-transparent to-sky-500/10 p-10 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-500 p-3 text-slate-950">
                <ShieldCheck size={24} />
              </div>

              <div>
                <p className="text-sm font-bold text-emerald-300">
                  Mi Bolsillo
                </p>

                <p className="text-xs text-slate-400">
                  Finanzas personales y empresariales
                </p>
              </div>
            </div>

            <h1 className="mt-12 max-w-md text-4xl font-black leading-tight">
              Tu dinero más claro,
              organizado y bajo control.
            </h1>

            <p className="mt-5 max-w-md leading-7 text-slate-400">
              Administra movimientos, metas,
              deudas, presupuestos y empresas
              desde una sola plataforma.
            </p>
          </div>

          <div className="space-y-4">
            <Benefit text="Panel personal Clásico, Premium y Copilot" />
            <Benefit text="Bolsi, tu asistente financiero inteligente" />
            <Benefit text="CRM y trazabilidad para empresas" />
          </div>
        </div>

        <div className="p-6 sm:p-9 lg:p-10">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
                <ShieldCheck size={22} />
              </div>

              <div>
                <p className="text-sm font-bold text-emerald-300">
                  Mi Bolsillo
                </p>

                <p className="text-xs text-slate-500">
                  Tu centro financiero
                </p>
              </div>
            </div>
          </div>

          {mode === "reset" ? (
            <button
              type="button"
              onClick={() =>
                changeMode("login")
              }
              disabled={isSubmitting}
              className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-white disabled:opacity-40"
            >
              <ArrowLeft size={17} />
              Volver al inicio de sesión
            </button>
          ) : (
            <div className="mb-7 grid grid-cols-2 rounded-2xl border border-white/10 bg-slate-950/50 p-1">
              <ModeButton
                active={mode === "login"}
                onClick={() =>
                  changeMode("login")
                }
              >
                Iniciar sesión
              </ModeButton>

              <ModeButton
                active={mode === "signup"}
                onClick={() =>
                  changeMode("signup")
                }
              >
                Crear cuenta
              </ModeButton>
            </div>
          )}

          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <Sparkles size={16} />
              Acceso seguro
            </p>

            <h2 className="mt-3 text-3xl font-black">
              {content.title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              {content.description}
            </p>
          </div>

          <form
            onSubmit={(event) =>
              void handleSubmit(event)
            }
            className="mt-8 space-y-5"
            noValidate
          >
            <FormField
              label="Correo electrónico"
              htmlFor="email"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 transition focus-within:border-emerald-400/50">
                <Mail
                  size={18}
                  className="shrink-0 text-slate-500"
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(
                      event.target.value
                    );
                    setLocalError(null);
                    setSuccessMessage(null);
                  }}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="tu@email.com"
                  disabled={isSubmitting}
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600 disabled:opacity-50"
                />
              </div>
            </FormField>

            {mode !== "reset" ? (
              <FormField
                label="Contraseña"
                htmlFor="password"
              >
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/60 px-4 transition focus-within:border-emerald-400/50">
                  <LockKeyhole
                    size={18}
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(event) => {
                      setPassword(
                        event.target.value
                      );
                      setLocalError(null);
                      setSuccessMessage(null);
                    }}
                    autoComplete={
                      mode === "signup"
                        ? "new-password"
                        : "current-password"
                    }
                    placeholder="Mínimo 6 caracteres"
                    disabled={isSubmitting}
                    className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-600 disabled:opacity-50"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (current) =>
                          !current
                      )
                    }
                    disabled={isSubmitting}
                    aria-label={
                      showPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                    className="shrink-0 text-slate-400 transition hover:text-white disabled:opacity-40"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {mode === "signup" &&
                password ? (
                  <PasswordStrength
                    score={
                      passwordStrength
                    }
                  />
                ) : null}
              </FormField>
            ) : null}

            {mode === "login" ? (
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(event) =>
                        setRememberMe(
                          event.target
                            .checked
                        )
                      }
                      disabled={
                        isSubmitting
                      }
                      className="h-4 w-4 rounded border-white/20 bg-slate-950 accent-emerald-500"
                    />

                    <span className="text-sm font-medium text-slate-300">
                      Mantener mi sesión
                      iniciada
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      changeMode("reset")
                    }
                    disabled={
                      isSubmitting
                    }
                    className="text-left text-sm font-semibold text-emerald-300 transition hover:text-emerald-200 disabled:opacity-40 sm:text-right"
                  >
                    ¿Olvidaste tu
                    contraseña?
                  </button>
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  Si estás usando un
                  computador compartido,
                  desactiva esta opción para
                  que la sesión termine al
                  cerrar el navegador.
                </p>
              </div>
            ) : null}

            {visibleError ? (
              <div
                role="alert"
                className="rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm leading-6 text-red-200"
              >
                {visibleError}
              </div>
            ) : null}

            {successMessage ? (
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm leading-6 text-emerald-200"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <span>
                  {successMessage}
                </span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitDisabled}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-400 px-4 py-4 font-black text-slate-950 shadow-lg shadow-emerald-500/10 transition duration-300 hover:scale-[1.01] hover:shadow-xl hover:shadow-emerald-500/20 disabled:cursor-not-allowed disabled:scale-100 disabled:opacity-50"
            >
              {isSubmitting ? (
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
              ) : mode === "signup" ? (
                <UserPlus size={19} />
              ) : mode === "reset" ? (
                <KeyRound size={19} />
              ) : (
                <LogIn size={19} />
              )}

              {isSubmitting
                ? content.loadingLabel
                : content.submitLabel}
            </button>
          </form>

          {mode !== "reset" ? (
            <>
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />

                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  o continúa con
                </span>

                <div className="h-px flex-1 bg-white/10" />
              </div>

              <button
                type="button"
                onClick={() =>
                  void handleGoogle()
                }
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white px-4 py-4 font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <GoogleIcon />

                Continuar con Google
              </button>
            </>
          ) : null}

          <p className="mt-7 text-center text-xs leading-5 text-slate-600">
            Al continuar, aceptas los
            términos de uso y la política de
            privacidad de Mi Bolsillo.
          </p>
        </div>
      </section>
    </main>
  );
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-3 text-sm font-bold transition ${
        active
          ? "bg-emerald-500 text-slate-950"
          : "text-slate-400 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function FormField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-slate-300"
      >
        {label}
      </label>

      {children}
    </div>
  );
}

function Benefit({
  text,
}: {
  text: string;
}) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-300">
      <div className="rounded-full bg-emerald-500/15 p-1 text-emerald-300">
        <CheckCircle2 size={15} />
      </div>

      <span>{text}</span>
    </div>
  );
}

function PasswordStrength({
  score,
}: {
  score: number;
}) {
  const label =
    score <= 1
      ? "Débil"
      : score <= 3
        ? "Aceptable"
        : "Fuerte";

  return (
    <div className="pt-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(
          (level) => (
            <div
              key={level}
              className={`h-1 flex-1 rounded-full ${
                level <= score
                  ? score <= 1
                    ? "bg-red-400"
                    : score <= 3
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                  : "bg-white/10"
              }`}
            />
          )
        )}
      </div>

      <p className="mt-2 text-xs text-slate-500">
        Seguridad de la contraseña:{" "}
        {label}
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.19-2.07H12v3.92h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.38Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.89 6.62-2.39l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.05v2.6A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.93A5.99 5.99 0 0 1 6.08 12c0-.67.11-1.32.31-1.93v-2.6H3.05A10 10 0 0 0 2 12c0 1.61.38 3.14 1.05 4.53l3.34-2.6Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.94c1.47 0 2.78.5 3.82 1.5l2.86-2.86A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.95 5.47l3.34 2.6C7.18 7.7 9.39 5.94 12 5.94Z"
      />
    </svg>
  );
}

function isValidEmail(
  value: string
): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value
  );
}

function translateAuthError(
  error: unknown
): string {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  if (
    message.includes(
      "auth/invalid-credential"
    ) ||
    message.includes(
      "auth/wrong-password"
    ) ||
    message.includes(
      "auth/user-not-found"
    )
  ) {
    return "El correo o la contraseña no son correctos.";
  }

  if (
    message.includes(
      "auth/email-already-in-use"
    )
  ) {
    return "Ya existe una cuenta registrada con este correo.";
  }

  if (
    message.includes(
      "auth/invalid-email"
    )
  ) {
    return "El correo electrónico no es válido.";
  }

  if (
    message.includes(
      "auth/weak-password"
    )
  ) {
    return "La contraseña es demasiado débil. Usa al menos 6 caracteres.";
  }

  if (
    message.includes(
      "auth/too-many-requests"
    )
  ) {
    return "Se realizaron demasiados intentos. Espera unos minutos antes de intentarlo otra vez.";
  }

  if (
    message.includes(
      "auth/popup-closed-by-user"
    )
  ) {
    return "Cerraste la ventana de Google antes de completar el acceso.";
  }

  if (
    message.includes(
      "auth/popup-blocked"
    )
  ) {
    return "El navegador bloqueó la ventana de Google. Habilita las ventanas emergentes e inténtalo nuevamente.";
  }

  if (
    message.includes(
      "auth/account-exists-with-different-credential"
    )
  ) {
    return "Este correo ya está asociado a otro método de inicio de sesión.";
  }

  if (
    message.includes(
      "auth/network-request-failed"
    )
  ) {
    return "No se pudo conectar. Revisa tu conexión a internet.";
  }

  if (
    message.includes(
      "auth/unauthorized-domain"
    )
  ) {
    return "Este dominio no está autorizado en Firebase Authentication.";
  }

  if (
    message.includes(
      "auth/operation-not-allowed"
    )
  ) {
    return "Este método de inicio de sesión no está habilitado en Firebase.";
  }

  return message.startsWith("Firebase:")
    ? "No se pudo completar la autenticación. Revisa los datos e inténtalo nuevamente."
    : message;
}