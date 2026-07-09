export type BolsiData = {
  income: number;
  expenses: number;
  debts: number;
  goals: number;
  movements: number;
};

export function getBolsiMessage(data: BolsiData): string {
  const { income, expenses, debts, goals, movements } = data;

  if (movements === 0) {
    return "👋 Bienvenido. Agrega tu primer movimiento para que pueda ayudarte.";
  }

  if (expenses > income) {
    return "⚠️ Este mes estás gastando más de lo que entra. Vamos a revisar eso con calma.";
  }

  if (income > expenses * 2) {
    return "🔥 Excelente. Tus ingresos están muy por encima de tus gastos.";
  }

  if (debts > income * 0.5) {
    return "💳 Tus deudas están subiendo. Mejor las vigilamos antes de que se pongan intensas.";
  }

  if (goals >= 3) {
    return "🎯 Vas muy bien. Tienes varias metas activas y eso habla de disciplina.";
  }

  return "😎 Todo luce bastante equilibrado. Sigue registrando tus movimientos.";
}