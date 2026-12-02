import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "../../../../lib/admin-auth";

const MAX_PDF_SIZE = 50 * 1024 * 1024;

export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "PDF yüklemek için Vercel Blob deposu bağlanmalı." }, { status: 503 });
  }

  try {
    const body = await request.json() as HandleUploadBody;
    const response = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!(await isAdmin())) throw new Error("Yetkisiz erişim");
        if (!pathname.toLocaleLowerCase("tr").endsWith(".pdf")) throw new Error("Yalnızca PDF yüklenebilir");
        const payload = clientPayload ? JSON.parse(clientPayload) as { issueId?: string } : {};
        if (!payload.issueId) throw new Error("Dergi sayısı seçilmedi");
        return {
          allowedContentTypes: ["application/pdf"],
          maximumSizeInBytes: MAX_PDF_SIZE,
          addRandomSuffix: true,
          tokenPayload: clientPayload,
        };
      },
    });
    return Response.json(response);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "PDF yüklenemedi" }, { status: 400 });
  }
}
