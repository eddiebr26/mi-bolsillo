"use client";

import { useState } from "react";

import type { User } from "firebase/auth";
import type { AssistantIntent } from "@/lib/assistant/actions";
import type { ChatMessage } from "@/app/assistant/hooks/useAssistantHistory";

import { saveAssistantMessage } from "@/services/assistantHistory";

type AssistantStats = {
  balance: number;
  income: number;
  expenses: number;
  savingsRate: number;
  debtsToPay: number;
  debtsToReceive: number;
  goalsProgress: number;
  budgetsTotal: number;
  budgetsSpent: number;
  score: number;
};

type AssistantResponse = {
  answer?: string;
  error?: string;
  intent?: AssistantIntent;
};

type UseAssistantChatParams = {
  user: User | null;
  stats: AssistantStats;
  messages: ChatMessage[];

  getRecentHistory: () => Array<{
    role: "user" | "assistant";
    content: string;
  }>;

  onIntentDetected: (
    intent: AssistantIntent | null
  ) => void;

  onSessionExpired: () => Promise<void>;
};

export function useAssistantChat({
  user,
  stats,
  messages,
  getRecentHistory,
  onIntentDetected,
  onSessionExpired,
}: UseAssistantChatParams) {
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function submitQuestion(
    value?: string
  ): Promise<void> {
    const text = (value ?? question).trim();

    if (!text || !user || isSending) {
      return;
    }

    setQuestion("");
    setIsSending(true);
    onIntentDetected(null);

    try {
      await saveAssistantMessage(
        user.uid,
        "user",
        text
      );

      const idToken =
        await user.getIdToken(true);

      const response = await fetch(
        "/api/assistant",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            question: text,
            history: getRecentHistory(),
            context: {
              balance: stats.balance,
              income: stats.income,
              expenses: stats.expenses,
              savingsRate:
                stats.savingsRate,
              debtsToPay:
                stats.debtsToPay,
              debtsToReceive:
                stats.debtsToReceive,
              goalsProgress:
                stats.goalsProgress,
              budgetsTotal:
                stats.budgetsTotal,
              budgetsSpent:
                stats.budgetsSpent,
              score: stats.score,
            },
          }),
        }
      );

      if (response.status === 401) {
        await onSessionExpired();
        return;
      }

      const data =
        (await response.json()) as AssistantResponse;

      if (!response.ok) {
        throw new Error(
          data.error ||
            "No se pudo consultar a Bolsi."
        );
      }

      const answer =
        data.answer ||
        "No pude generar una respuesta en este momento.";

      await saveAssistantMessage(
        user.uid,
        "assistant",
        answer
      );

      if (
        data.intent &&
        data.intent.action !== "none" &&
        data.intent.requiresConfirmation
      ) {
        onIntentDetected(data.intent);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Ocurrió un error consultando a Bolsi.";

      try {
        await saveAssistantMessage(
          user.uid,
          "assistant",
          `No pude completar eso ahora mismo. ${message}`
        );
      } catch (historyError) {
        console.error(
          "No se pudo guardar el error en el historial:",
          historyError
        );
      }
    } finally {
      setIsSending(false);
    }
  }

  return {
    question,
    setQuestion,
    isSending,
    submitQuestion,
    messages,
  };
}