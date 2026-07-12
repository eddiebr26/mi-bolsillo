"use client";

import { useState } from "react";

import type { User } from "firebase/auth";
import type { AssistantIntent } from "@/lib/assistant/actions";

import { saveAssistantMessage } from "@/services/assistantHistory";
import { saveAssistantActionLog } from "@/services/assistantActionLogs";
import { executeAssistantIntent } from "@/services/assistantExecutor";

type UseAssistantActionsParams = {
  user: User | null;
};

export function useAssistantActions({
  user,
}: UseAssistantActionsParams) {
  const [pendingIntent, setPendingIntent] =
    useState<AssistantIntent | null>(null);

  const [isExecuting, setIsExecuting] =
    useState(false);

  async function confirmPendingAction(): Promise<void> {
    if (!user || !pendingIntent || isExecuting) {
      return;
    }

    const intent = pendingIntent;

    setIsExecuting(true);

    try {
      const result = await executeAssistantIntent({
        ownerId: user.uid,
        intent,
      });

      await saveAssistantMessage(
        user.uid,
        "assistant",
        result.message
      );

      try {
        await saveAssistantActionLog(
          user.uid,
          intent.action,
          "completed",
          result.message,
          intent.data
        );
      } catch (logError) {
        console.error(
          "No se pudo registrar la acción completada:",
          logError
        );
      }

      setPendingIntent(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo ejecutar la acción.";

      try {
        await saveAssistantMessage(
          user.uid,
          "assistant",
          `No pude guardar eso. ${message}`
        );
      } catch (historyError) {
        console.error(
          "No se pudo guardar el error en el historial:",
          historyError
        );
      }

      try {
        await saveAssistantActionLog(
          user.uid,
          intent.action,
          "failed",
          message,
          intent.data
        );
      } catch (logError) {
        console.error(
          "No se pudo registrar la acción fallida:",
          logError
        );
      }
    } finally {
      setIsExecuting(false);
    }
  }

  async function cancelPendingAction(): Promise<void> {
    if (!user || !pendingIntent || isExecuting) {
      return;
    }

    const intent = pendingIntent;

    setIsExecuting(true);

    try {
      try {
        await saveAssistantActionLog(
          user.uid,
          intent.action,
          "cancelled",
          "El usuario canceló la acción.",
          intent.data
        );
      } catch (logError) {
        console.error(
          "No se pudo registrar la cancelación:",
          logError
        );
      }

      await saveAssistantMessage(
        user.uid,
        "assistant",
        "Acción cancelada. No guardé nada 👍"
      );

      setPendingIntent(null);
    } catch (error) {
      console.error(
        "No se pudo cancelar la acción:",
        error
      );
    } finally {
      setIsExecuting(false);
    }
  }

  function clearPendingIntent(): void {
    setPendingIntent(null);
  }

  return {
    pendingIntent,
    setPendingIntent,

    isExecuting,

    confirmPendingAction,
    cancelPendingAction,
    clearPendingIntent,
  };
}