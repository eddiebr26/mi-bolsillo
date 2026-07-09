import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

const settings = [
  "🌙 Tema oscuro",
  "🌎 Idioma: Español",
  "💵 Moneda: RD$",
  "🔔 Notificaciones",
  "🔐 Seguridad",
  "❤️ Compartir espacio",
];

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-3xl">
        <Badge>Configuración</Badge>

        <h1 className="mt-4 text-3xl font-black">Ajustes</h1>

        <div className="mt-6 space-y-4">
          {settings.map((item) => (
            <AppCard key={item} className="flex items-center justify-between">
              <span className="font-semibold">{item}</span>
              <span className="text-slate-400">›</span>
            </AppCard>
          ))}
        </div>
      </section>
    </main>
  );
}