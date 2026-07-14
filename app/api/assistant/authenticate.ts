import { getAdminAuth } from "@/lib/firebase/admin";

export class AuthenticationError extends Error {
  status: number;

  constructor(
    message: string,
    status = 401
  ) {
    super(message);
    this.name = "AuthenticationError";
    this.status = status;
  }
}

export async function authenticateAssistantRequest(
  request: Request
): Promise<string> {
  const authorization =
    request.headers.get("authorization");

  if (
    !authorization ||
    !authorization.startsWith("Bearer ")
  ) {
    throw new AuthenticationError(
      "Sesión no autorizada."
    );
  }

  const idToken = authorization
    .slice(7)
    .trim();

  if (!idToken) {
    throw new AuthenticationError(
      "Token de sesión inválido."
    );
  }

  try {
    const decodedToken =
      await getAdminAuth().verifyIdToken(idToken);

    if (!decodedToken.uid) {
      throw new AuthenticationError(
        "No se pudo identificar al usuario."
      );
    }

    return decodedToken.uid;
  } catch (error) {
    if (error instanceof AuthenticationError) {
      throw error;
    }

    console.error(
      "Error verificando sesión de Firebase:",
      error
    );

    throw new AuthenticationError(
      "Tu sesión expiró. Inicia sesión nuevamente."
    );
  }
}