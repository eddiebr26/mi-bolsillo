"use client";

import { useAuth } from "@/hooks/useAuth";
import { useData } from "@/hooks/useData";
import { useStatistics } from "@/hooks/useStatistics";

import { useAssistantActions } from "./useAssistantActions";
import { useAssistantChat } from "./useAssistantChat";
import { useAssistantHistory } from "./useAssistantHistory";

export function useAssistant() {
  const {
    user,
    signOutUser,
  } = useAuth();

  const { loading: dataLoading } = useData();
  const stats = useStatistics();

  const actions = useAssistantActions({
    user,
  });

  const history = useAssistantHistory({
    user,
    isSending: actions.isExecuting,
  });

  async function handleSessionExpired(): Promise<void> {
    try {
      await signOutUser();
    } catch (error) {
      console.error(
        "No se pudo cerrar la sesión vencida:",
        error
      );
    } finally {
      window.location.assign("/");
    }
  }

  const chat = useAssistantChat({
    user,
    stats,
    messages: history.messages,
    getRecentHistory: history.getRecentHistory,
    onIntentDetected: actions.setPendingIntent,
    onSessionExpired: handleSessionExpired,
  });

  const isSending =
    chat.isSending || actions.isExecuting;

  async function clearHistory(): Promise<void> {
    if (isSending) {
      return;
    }

    const cleared =
      await history.clearHistory();

    if (cleared) {
      actions.clearPendingIntent();
    }
  }

  return {
    user,
    stats,

    question: chat.question,
    setQuestion: chat.setQuestion,

    messages: history.messages,
    pendingIntent: actions.pendingIntent,

    isSending,

    loading:
      dataLoading ||
      history.historyLoading,

    submitQuestion:
      chat.submitQuestion,

    confirmPendingAction:
      actions.confirmPendingAction,

    cancelPendingAction:
      actions.cancelPendingAction,

    clearHistory,
  };
}