"use client";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

const items = [
  { id: "1", title: "Internet", date: "Día 15", amount: 1200, emoji: "🌐" },
  { id: "2", title: "Pago motor", date: "Día 30", amount: 5050, emoji: "🏍️" },
  { id: "3", title: "Netflix", date: "Día 15", amount: 350, emoji: "🎬" },
  { id: "4", title: "Salario", date: "Día 15", amount: 25000, emoji: "💰" },
];

export default function CalendarPage() {
  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <Badge>Calendario</Badge>

        <h1 className="mt-4 text-3xl font-black">Calendario financiero</h1>

        <div className="mt-6 space-y-3">
          {items.map((item) => (
            <AppCard
              key={item.id}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="text-3xl">{item.emoji}</div>

                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="text-sm text-slate-400">{item.date}</p>
                </div>
              </div>

              <p className="font-black">
                RD${item.amount.toLocaleString("es-DO")}
              </p>
            </AppCard>
          ))}
        </div>
      </section>
    </main>
  );
}