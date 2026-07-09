import { Badge } from "@/components/ui/Badge";

export default function DebtsPage() {
  return (
    <main className="min-h-screen bg-[#07111f] p-8 text-white">
      <Badge>Deudas</Badge>
      <h1 className="mt-4 text-4xl font-black">Mis deudas</h1>
      <p className="mt-3 text-slate-400">
        Aquí podrás ver lo que debes y lo que te deben.
      </p>
    </main>
  );
}