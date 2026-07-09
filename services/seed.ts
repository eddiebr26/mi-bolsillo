import { createSpace } from "@/services/spaces";
import { createMovement } from "@/services/movements";
import { createDebt } from "@/services/debts";
import { createProject } from "@/services/projects";
import { createGoal } from "@/services/goals";

const ownerId = "demo-user";

export async function seedDemoData() {
  const spaces = [
    {
      id: "space-personal",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId,
      name: "Personal",
      type: "personal",
      members: "Solo tú",
      color: "from-emerald-500/20 to-emerald-400/10",
      icon: "🧠",
    },
    {
      id: "space-couple",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId,
      name: "Hogar",
      type: "couple",
      members: "Tú + pareja",
      color: "from-rose-500/20 to-pink-400/10",
      icon: "❤️",
    },
    {
      id: "space-family",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId,
      name: "Familia",
      type: "family",
      members: "Todos",
      color: "from-sky-500/20 to-cyan-400/10",
      icon: "🏡",
    },
    {
      id: "space-business",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId,
      name: "Negocio",
      type: "business",
      members: "Equipo",
      color: "from-amber-500/20 to-orange-400/10",
      icon: "💼",
    },
  ];

  for (const space of spaces) {
    await createSpace("demo-user", space as never);
  }

  await createMovement("demo-user", {
    id: "m1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId,
    type: "income",
    title: "Transferencia recibida",
    amount: 18000,
    category: "Salario",
    date: "2026-07-04",
    createdBy: "Edili",
    spaceId: "space-personal",
  } as never);

  await createMovement("demo-user", {
    id: "m2",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId,
    type: "expense",
    title: "Pago de renta",
    amount: 7200,
    category: "Hogar",
    date: "2026-07-03",
    createdBy: "Edili",
    spaceId: "space-couple",
  } as never);

  await createDebt({
    id: "debt-1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId,
    spaceId: "space-couple",
    kind: "i_owe",
    person: "Mateo",
    amount: 12000,
    paidAmount: 4000,
    dueDate: "2026-07-10",
    note: "Parte del viaje",
    status: "pending",
  } as never);

  await createProject({
    id: "project-1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId,
    spaceId: "space-personal",
    name: "Viaje de fin de año",
    description: "Ahorro para vacaciones",
    budget: 40000,
    income: 52000,
    expenses: 22000,
    status: "active",
  } as never);

  await createGoal({
    id: "goal-1",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerId,
    spaceId: "space-personal",
    name: "Fondo de emergencia",
    targetAmount: 50000,
    currentAmount: 18000,
    deadline: "2026-12-31",
    category: "Emergencias",
  } as never);
}
