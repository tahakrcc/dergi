import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../app/chatgpt-auth";

export async function getAdminUser() {
  const user = await getChatGPTUser();
  if (!user) return { user: null, authorized: false };
  const allowed = (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return { user, authorized: allowed.includes(user.email.toLowerCase()) };
}
