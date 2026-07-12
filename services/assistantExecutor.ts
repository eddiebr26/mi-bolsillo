import { createBudget } from "@/services/budgets";
import { createDebt } from "@/services/debts";
import { createGoal } from "@/services/goals";
import { createMovement } from "@/services/movements";

import type { AssistantIntent } from "@/lib/assistant/actions";
import type { Budget } from "@/types/budget";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Movement } from "@/types/movement";

type ExecuteAssistantIntentParams = {
  ownerId: string;
  intent: AssistantIntent;
};

type ExecuteAssistantIntentResult = {
  message: string;
};

function getToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function getCurrentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

function requireText(
  value: unknown,
  fieldName: string
): string {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    throw new Error(
      `Falta el dato requerido: ${fieldName}.`
    );
  }

  return value.trim();
}

function requireAmount(
  value: unknown,
  fieldName: string
): number {
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error(
      `El dato ${fieldName} debe ser un monto mayor que cero.`
    );
  }

  return amount;
}

export async function executeAssistantIntent({
  ownerId,
  intent,
}: ExecuteAssistantIntentParams): Promise<ExecuteAssistantIntentResult> {
  const now = new Date().toISOString();
  const data = intent.data;

  switch (intent.action) {
    case "create_debt": {
      const debt: Debt = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId,
        spaceId: "space-personal",
        kind: "i_owe",
        person: requireText(
          data.person,
          "persona"
        ),
        amount: requireAmount(
          data.amount,
          "monto"
        ),
        paidAmount: 0,
        dueDate: requireText(
          data.dueDate,
          "fecha de vencimiento"
        ),
        note:
          typeof data.note === "string"
            ? data.note.trim()
            : "",
        status: "pending",
      };

      await createDebt(ownerId, debt);

      return {
        message:
          "Listo, registré la deuda. Esa ya no se nos pierde de vista 👀",
      };
    }

    case "create_goal": {
      const goal: Goal = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId,
        spaceId: "space-personal",
        name: requireText(
          data.name,
          "nombre de la meta"
        ),
        targetAmount: requireAmount(
          data.targetAmount ?? data.amount,
          "monto objetivo"
        ),
        currentAmount: 0,
        deadline: requireText(
          data.deadline,
          "fecha límite"
        ),
        category:
          typeof data.category === "string" &&
          data.category.trim()
            ? data.category.trim()
            : "Ahorro",
      };

      await createGoal(ownerId, goal);

      return {
        message:
          "Meta creada. Ahora sí, vamos a meterle mano a ese objetivo 🎯",
      };
    }

    case "create_budget": {
      const budget: Budget = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId,
        spaceId: "space-personal",
        name: requireText(
          data.name,
          "nombre del presupuesto"
        ),
        amount: requireAmount(
          data.amount,
          "monto"
        ),
        spent: 0,
        month:
          typeof data.month === "string" &&
          data.month.trim()
            ? data.month.trim()
            : getCurrentMonth(),
        category:
          typeof data.category === "string" &&
          data.category.trim()
            ? data.category.trim()
            : "General",
      };

      await createBudget(ownerId, budget);

      return {
        message:
          "Presupuesto creado. Que ese dinero no se vaya de paseo sin permiso 😅",
      };
    }

    case "create_income":
    case "create_expense": {
      const movement: Movement = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId,
        createdBy: ownerId,
        spaceId: "space-personal",
        title: requireText(
          data.title,
          "título"
        ),
        category:
          typeof data.category === "string" &&
          data.category.trim()
            ? data.category.trim()
            : "General",
        amount: requireAmount(
          data.amount,
          "monto"
        ),
        date:
          typeof data.date === "string" &&
          data.date.trim()
            ? data.date.trim()
            : getToday(),
        type:
          intent.action === "create_income"
            ? "income"
            : "expense",
        tags: [],
      };

      await createMovement(
        ownerId,
        movement
      );

      return {
        message:
          intent.action === "create_income"
            ? "Ingreso registrado. Eso sí se siente bonito 💰"
            : "Gasto registrado. La cuenta bancaria lo sintió, pero ya quedó organizado 😅",
      };
    }

    case "none": {
      throw new Error(
        "No hay ninguna acción para ejecutar."
      );
    }

    default: {
      throw new Error(
        "Bolsi no reconoce esta acción."
      );
    }
  }
}