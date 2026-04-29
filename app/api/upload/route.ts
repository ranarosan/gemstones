import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";
import { z } from "zod";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const schema = z.object({
  file: z.string().startsWith("data:"),
  folder: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { file, folder } = schema.parse(body);

    if (process.env.CLOUDINARY_CLOUD_NAME) {
      const result = await uploadImage(file, folder);
      return NextResponse.json(result);
    }

    // Dev/self-hosted fallback: write data URL to /public/uploads
    const match = file.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Invalid file format" }, { status: 400 });
    }
    const ext = match[1].split("/")[1].replace("jpeg", "jpg").split("+")[0];
    const buffer = Buffer.from(match[2], "base64");
    const id = randomUUID();
    const fileName = `${id}.${ext}`;

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({ url: `/uploads/${fileName}`, publicId: id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "Upload failed" }, { status: 400 });
  }
}
