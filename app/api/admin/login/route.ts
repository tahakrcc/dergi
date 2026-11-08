import { createAdminSession, verifyAdminPassword } from "../../../../lib/admin-auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  if (!(await verifyAdminPassword(password))) return Response.redirect(new URL("/admin?error=1", request.url), 303);
  await createAdminSession();
  return Response.redirect(new URL("/admin", request.url), 303);
}
