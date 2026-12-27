import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/session";
import { sql } from "@/lib/db";

export async function GET(request, { params }) {
  if (!await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value)) {
    return new Response(null, { status: 401 });
  }
  const { id } = await params;
  const [file] = await sql`select data_url from offer_calculator_photos where id = ${id}`;
  const content = file?.data_url?.match(/^data:(image\/(?:jpeg|png|webp|hei[cf])|application\/pdf);base64,([A-Za-z0-9+/=]+)$/);
  if (!content) return new Response(null, { status: 404 });
  const extension = content[1].split("/")[1];
  return new Response(Buffer.from(content[2], "base64"), {
    headers: {
      "Content-Type": content[1],
      "Content-Disposition": `attachment; filename="calculator-photo.${extension}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
