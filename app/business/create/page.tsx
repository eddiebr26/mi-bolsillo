"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  LoaderCircle,
  Save,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";

import { createOrganization } from "@/services/organizations";

type Currency = "DOP" | "USD";

type OrganizationForm = {
  name: string;
  legalName: string;
  taxId: string;
  email: string;
  phone: string;
  country: string;
  currency: Currency;
};

const initialForm: OrganizationForm = {
  name: "",
  legalName: "",
  taxId: "",
  email: "",
  phone: "",
  country: "República Dominicana",
  currency: "DOP",
};

export default function CreateBusinessPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const {
    refreshPlan,
    setActiveOrganization,
  } = usePlan();

  const [form, setForm] =
    useState<OrganizationForm>(initialForm);

  const [saving, setSaving] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  function updateField<K extends keyof OrganizationForm>(
    field: K,
    value: OrganizationForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ): Promise<void> {
    event.preventDefault();

    if (!user || saving) {
      return;
    }

    const name = form.name.trim();

    if (!name) {
      setError(
        "Escribe el nombre comercial de la empresa."
      );
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const organization =
        await createOrganization(user.uid, {
          name,
          legalName: form.legalName,
          taxId: form.taxId,
          email: form.email,
          phone: form.phone,
          country: form.country,
          currency: form.currency,
        });

      await refreshPlan();

      await setActiveOrganization(
        organization.id
      );

      router.push("/account");
      router.refresh();
    } catch (creationError) {
      console.error(
        "No se pudo crear la empresa:",
        creationError
      );

      setError(
        creationError instanceof Error
          ? creationError.message
          : "No se pudo crear la empresa."
      );
    } finally {
      setSaving(false);
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando cuenta...
      </main>
    );
  }

  if (!user) {
    router.replace("/login");

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Redirigiendo...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-3xl">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Volver al Centro de cuenta
        </Link>

        <div className="mt-6">
          <Badge>Plan Empresas</Badge>

          <h1 className="mt-4 text-4xl font-black">
            Crear cuenta empresarial
          </h1>

          <p className="mt-2 text-slate-400">
            Registra tu empresa para habilitar CRM,
            finanzas, equipo y trazabilidad.
          </p>
        </div>

        <AppCard className="mt-8">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <div className="rounded-2xl bg-sky-500/15 p-3 text-sky-300">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="font-black">
                Información de la empresa
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Podrás editar estos datos más adelante.
              </p>
            </div>
          </div>

          <form
            onSubmit={(event) =>
              void handleSubmit(event)
            }
            className="mt-6 space-y-5"
          >
            <FormField
              label="Nombre comercial"
              required
            >
              <input
                value={form.name}
                onChange={(event) =>
                  updateField(
                    "name",
                    event.target.value
                  )
                }
                placeholder="Ejemplo: EVCORE"
                className={inputClassName}
              />
            </FormField>

            <FormField label="Razón social">
              <input
                value={form.legalName}
                onChange={(event) =>
                  updateField(
                    "legalName",
                    event.target.value
                  )
                }
                placeholder="Nombre legal de la empresa"
                className={inputClassName}
              />
            </FormField>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="RNC o identificación fiscal">
                <input
                  value={form.taxId}
                  onChange={(event) =>
                    updateField(
                      "taxId",
                      event.target.value
                    )
                  }
                  placeholder="RNC"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Moneda">
                <select
                  value={form.currency}
                  onChange={(event) =>
                    updateField(
                      "currency",
                      event.target.value as Currency
                    )
                  }
                  className={inputClassName}
                >
                  <option value="DOP">
                    Peso dominicano — DOP
                  </option>

                  <option value="USD">
                    Dólar estadounidense — USD
                  </option>
                </select>
              </FormField>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="Correo">
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField(
                      "email",
                      event.target.value
                    )
                  }
                  placeholder="empresa@correo.com"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Teléfono">
                <input
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value
                    )
                  }
                  placeholder="+1 809 000 0000"
                  className={inputClassName}
                />
              </FormField>
            </div>

            <FormField label="País">
              <input
                value={form.country}
                onChange={(event) =>
                  updateField(
                    "country",
                    event.target.value
                  )
                }
                className={inputClassName}
              />
            </FormField>

            {error ? (
              <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/account"
                className="rounded-2xl border border-white/10 px-5 py-3 text-center text-sm font-semibold text-slate-300"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                disabled={
                  saving || !form.name.trim()
                }
                className="flex items-center justify-center gap-2 rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={18} />
                )}

                {saving
                  ? "Creando empresa..."
                  : "Crear empresa"}
              </button>
            </div>
          </form>
        </AppCard>
      </section>
    </main>
  );
}

function FormField({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-300">
        {label}

        {required ? (
          <span className="ml-1 text-red-300">
            *
          </span>
        ) : null}
      </span>

      {children}
    </label>
  );
}

const inputClassName =
  "w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-sky-400/50";