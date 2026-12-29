import axios from "axios";
import { z } from "zod";

export const userSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["admin", "customer"]),
});

const sessionSchema = z.object({
  token: z.string().min(1),
  expires_at: z.string().refine(value => Number.isFinite(Date.parse(value))),
});
export const loginSchema = sessionSchema.extend({ user: userSchema, token_type: z.literal("Bearer") });
type Session = z.infer<typeof sessionSchema>;

const key = "firstoffice.session";

export function readSession(): Session | null {
  try {
    const parsed = sessionSchema.safeParse(JSON.parse(sessionStorage.getItem(key) ?? "null"));
    if (parsed.success && Date.parse(parsed.data.expires_at) > Date.now()) return parsed.data;
    sessionStorage.removeItem(key);
  } catch {
    return null;
  }
  return null;
}

export function saveSession(session: Session) {
  // Keep only the current tab's expiring credentials. Never cache a role or a password.
  sessionStorage.setItem(key, JSON.stringify(sessionSchema.parse(session)));
}

export function clearSession(token: string) {
  if (readSession()?.token === token) sessionStorage.removeItem(key);
}

export function isKeyError(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401
    && error.response.data?.message === "API key tidak ada atau tidak valid.";
}

// Limit the bearer header to requests initiated by the private area.
export function privateClient(baseURL: string | undefined, session: Session, end: () => void, deny: () => void) {
  const client = axios.create({
    baseURL,
    timeout: 20000,
    headers: { Accept: "application/json", Authorization: "Bearer " + session.token },
  });
  client.interceptors.response.use(undefined, error => {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401 && !isKeyError(error)) end();
      if (error.response?.status === 403) deny();
    }
    return Promise.reject(error);
  });
  return client;
}
