import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-3xl">
        <Badge>Perfil</Badge>

        <h1 className="mt-4 text-3xl font-black">Mi perfil</h1>

        <AppCard className="mt-6">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-500 text-4xl">
              🐷
            </div>

            <div>
              <h2 className="text-2xl font-bold">Edili</h2>
              <p className="text-slate-400">invitado@mibolsillo.app</p>
              <p className="mt-1 text-sm text-emerald-300">Modo invitado</p>
            </div>
          </div>
        </AppCard>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <AppCard>
            <p className="text-sm text-slate-400">Score</p>
            <h3 className="mt-2 text-2xl font-black">84/100</h3>
          </AppCard>

          <AppCard>
            <p className="text-sm text-slate-400">Racha</p>
            <h3 className="mt-2 text-2xl font-black">🔥 1 día</h3>
          </AppCard>

          <AppCard>
            <p className="text-sm text-slate-400">Espacio</p>
            <h3 className="mt-2 text-2xl font-black">Personal</h3>
          </AppCard>
        </div>

        <Button className="mt-6 w-full">Editar perfil</Button>
      </section>
    </main>
  );
}