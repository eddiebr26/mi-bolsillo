import { createSpace } from "./spaces";
import { createMovement } from "./movements";
import { createDebt } from "./debts";
import { createProject } from "./projects";
import { createGoal } from "./goals";

const ownerId = "demo-user";

export async function seedDemoData() {
  const now = new Date().toISOString();

  const spaces = [
    {
      id: "space-personal",
      createdAt: now,
      updatedAt: now,
      ownerId,
      name: "Personal",
      type: "personal",
      members: "Solo tú",
      color: "emerald",
      icon: "👤",
    },
    {
      id: "space-couple",
      createdAt: now,
      updatedAt: now,
      ownerId,
      name: "Pareja",
      type: "couple",
      members: "2 personas",
      color: "rose",
      icon: "❤️",
    },
  ];

  for (const space of spaces) {
    await createSpace(ownerId, space as never);
  }

  await createMovement(ownerId, {
    id: "movement-income-demo",
    title: "Salario",
    category: "Trabajo",
    amount: 25000,
    date: new Date().toISOString().slice(0, 10),
    type: "income",
    ownerId,
    createdBy: ownerId,
    spaceId: "space-personal",
    createdAt: now,
    updatedAt: now,
    tags: [],
  });

  await createMovement(ownerId, {
    id: "movement-expense-demo",
    title: "Internet",
    category: "Servicios",
    amount: 1200,
    date: new Date().toISOString().slice(0, 10),
    type: "expense",
    ownerId,
    createdBy: ownerId,
    spaceId: "space-personal",
    createdAt: now,
    updatedAt: now,
    tags: [],
  });

  await createDebt({
    id: "debt-demo",
    person: "Tarjeta",
    amount: 10000,
    kind: "i_owe",
    dueDate: new Date().toISOString().slice(0, 10),
    note: "Deuda de ejemplo",
    ownerId,
    spaceId: "space-personal",
    createdAt: now,
    updatedAt: now,
  } as never);

  await createProject({
    id: "project-demo",
    name: "EVCORE",
    description: "Proyecto de ropa urbana",
    budget: 50000,
    income: 0,
    expenses: 0,
    status: "active",
    ownerId,
    spaceId: "space-personal",
    createdAt: now,
    updatedAt: now,
  } as never);

  await createGoal({
    id: "goal-demo",
    name: "Fondo de emergencia",
    category: "Ahorro",
    targetAmount: 40000,
    currentAmount: 5000,
    deadline: new Date().toISOString().slice(0, 10),
    ownerId,
    spaceId: "space-personal",
    createdAt: now,
    updatedAt: now,
  } as never);
}