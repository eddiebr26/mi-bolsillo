import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

type CalendarItem = {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: "bill" | "debt" | "goal" | "income";
};

const items: CalendarItem[] = [
  { id: "1", title: "Internet", date: "15", amount: 1200, type: "bill" },
  { id: "2", title: "Pago motor", date: "30", amount: 5050, type: "debt" },
  { id: "3", title: "Meta de ahorro", date: "25", amount: 3000, type: "goal" },
  { id: "4", title: "Salario", date: "15", amount: 25000, type: "income" },
];

export function FinancialCalendar() {
  return (
    <AppCard>
      <div className="flex items-center justify-between">
        <div>
          <Badge>Calendario</Badge>
          <h3 className="mt-3 text-2xl font-black">Próximos movimientos</h3>
        </div>
        <div className="text-4xl">📅</div>
      </div>
      <div className="mt-5 space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-2xl bg-white/10 p-4">
            <div>
              <p className="font-bold">{item.title}</p>
              <p className="text-sm text-slate-300">Día {item.date}</p>
            </div>
            <p className="font-black">RD${item.amount.toLocaleString("es-DO")}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-300">
        Bolsi dice: mejor recordar antes que pagar con susto 😅
      </p>
    </AppCard>
  );
}
