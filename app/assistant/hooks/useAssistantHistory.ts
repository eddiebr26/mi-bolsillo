"use client";

import { useEffect, useState } from "react";

import {
  clearAssistantHistory,
  subscribeToAssistantHistory,
} from "@/services/assistantHistory";

import type { User } from "firebase/auth";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export const welcomeMessage: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hola, soy Bolsi. Puedo analizar tus finanzas y ayudarte a registrar gastos, ingresos, deudas, metas y presupuestos 🧮",
};

type UseAssistantHistoryParams = {
  user: User | null;
  isSending: boolean;
};

export function useAssistantHistory({
  user,
  isSending,
}: UseAssistantHistoryParams) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    welcomeMessage,
  ]);

  const [historyLoading, setHistoryLoading] =
    useState(true);

  useEffect(() => {
    if (!user) {
      setMessages([welcomeMessage]);
      setHistoryLoading(false);
      return;
    }

    setHistoryLoading(true);

    const unsubscribe = subscribeToAssistantHistory(
      user.uid,
      (history) => {
        if (history.length === 0) {
          setMessages([welcomeMessage]);
        } else {
          setMessages(
            history.map((message) => ({
              id: message.id,
              role: message.role,
              content: message.content,
            }))
          );
        }

        setHistoryLoading(false);
      },
      (error) => {
        console.error(
          "No se pudo cargar el historial de Bolsi:",
          error
        );

        setMessages([welcomeMessage]);
        setHistoryLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  async function clearHistory(): Promise<boolean> {
    if (!user || isSending) {
      return false;
    }

    const confirmed = window.confirm(
      "¿Quieres borrar toda la conversación con Bolsi?"
    );

    if (!confirmed) {
      return false;
    }

    try {
      await clearAssistantHistory(user.uid);

      setMessages([welcomeMessage]);

      return true;
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "No se pudo borrar la conversación."
      );

      return false;
    }
  }

  function getRecentHistory() {
    return messages
      .filter((message) => message.id !== "welcome")
      .slice(-10)
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));
  }

  return {
    messages,
    setMessages,
    historyLoading,
    clearHistory,
    getRecentHistory,
  };
}