"use client";

import {
  Bot,
  Check,
  Send,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";

import type { AssistantIntent } from "@/lib/assistant/actions";
import type { ChatMessage } from "@/app/assistant/hooks/useAssistantHistory";

type AssistantChatProps = {
  messages: ChatMessage[];
  question: string;
  isSending: boolean;
  pendingIntent: AssistantIntent | null;
  hasUser: boolean;

  onQuestionChange: (value: string) => void;
  onSubmit: (value?: string) => Promise<void>;
  onConfirm: () => Promise<void>;
  onCancel: () => Promise<void>;
};

export function AssistantChat({
  messages,
  question,
  isSending,
  pendingIntent,
  hasUser,
  onQuestionChange,
  onSubmit,
  onConfirm,
  onCancel,
}: AssistantChatProps) {
  return (
    <AppCard className="flex min-h-[650px] flex-col">
      <div className="flex items-center gap-3 border-b border-white/10 pb-4">
        <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
          <Bot size={22} />
        </div>

        <div>
          <p className="font-black">Bolsi</p>

          <p className="text-sm text-slate-500">
            Asistente financiero con memoria
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto py-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            {message.role === "assistant" ? (
              <div className="mt-1 h-fit rounded-xl bg-emerald-500/15 p-2 text-emerald-300">
                <Sparkles size={16} />
              </div>
            ) : null}

            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-3 text-sm leading-6 ${
                message.role === "user"
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-white/10 bg-slate-950/70 text-slate-300"
              }`}
            >
              {message.content}
            </div>

            {message.role === "user" ? (
              <div className="mt-1 h-fit rounded-xl bg-white/10 p-2 text-slate-300">
                <UserRound size={16} />
              </div>
            ) : null}
          </div>
        ))}

        {pendingIntent ? (
          <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-5">
            <p className="text-sm font-semibold text-amber-300">
              Confirmación requerida
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-200">
              {pendingIntent.confirmationMessage}
            </p>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => void onCancel()}
                disabled={isSending}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 disabled:opacity-40"
              >
                <X size={17} />
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => void onConfirm()}
                disabled={isSending}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 disabled:opacity-40"
              >
                <Check size={17} />
                Confirmar
              </button>
            </div>
          </div>
        ) : null}

        {isSending ? (
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/15 p-2 text-emerald-300">
              <Sparkles size={16} />
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-400">
              *Bolsi revisa las cuentas 🧮*
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex gap-3 border-t border-white/10 pt-4">
        <input
          value={question}
          onChange={(event) =>
            onQuestionChange(event.target.value)
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey
            ) {
              event.preventDefault();
              void onSubmit();
            }
          }}
          disabled={isSending || !hasUser}
          placeholder="Ejemplo: registra RD$850 de gasolina..."
          className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none disabled:opacity-50"
        />

        <button
          type="button"
          onClick={() => void onSubmit()}
          disabled={
            isSending ||
            !question.trim() ||
            !hasUser
          }
          className="rounded-2xl bg-emerald-500 p-3 text-slate-950 disabled:opacity-40"
        >
          <Send size={20} />
        </button>
      </div>
    </AppCard>
  );
}