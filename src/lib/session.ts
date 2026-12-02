// Jeton de session signé (utilisable dans le middleware Edge et côté serveur)
import { SignJWT, jwtVerify } from "jose"

export const SESSION_COOKIE = "oresade_session"
export const SESSION_DAYS = 7

export type SessionPayload = { uid: string; role: "ADMIN" | "EDITOR"; name: string }

function secretKey() {
  const s = process.env.AUTH_SECRET
  if (!s || s.length < 32) {
    throw new Error("AUTH_SECRET manquant ou trop court (32 caractères minimum).")
  }
  return new TextEncoder().encode(s)
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey())
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secretKey())
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}
