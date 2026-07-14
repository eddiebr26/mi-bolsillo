import { MAX_TOOL_CONTEXT_LENGTH } from "./constants";

export function normalizeConfidence(
  value: unknown
): number {
  const confidence = Number(value);

  if (!Number.isFinite(confidence)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(1, confidence)
  );
}

export function safeSerialize(
  value: unknown
): string {
  try {
    const json = JSON.stringify(
      value,
      null,
      2
    );

    if (
      json.length >
      MAX_TOOL_CONTEXT_LENGTH
    ) {
      return (
        json.slice(
          0,
          MAX_TOOL_CONTEXT_LENGTH
        ) + "\n[Resultado recortado]"
      );
    }

    return json;
  } catch {
    return "No se pudo serializar el resultado.";
  }
}