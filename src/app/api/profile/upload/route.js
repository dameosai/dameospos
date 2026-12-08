import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

function sanitizeSegment(value, fallback) {
  const cleaned = String(value || "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned || fallback;
}

function getFileExtension(file) {
  const originalName = file?.name || "";
  const extFromName = path.extname(originalName).replace(".", "").toLowerCase();
  if (extFromName && /^[a-z0-9]+$/.test(extFromName)) {
    return extFromName;
  }
  const mime = String(file?.type || "").toLowerCase();
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/gif") return "gif";
  return "png";
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const userId = formData.get("userId");
    const name = formData.get("name");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!file.type || !file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    const safeUserId = sanitizeSegment(userId, "USER");
    const safeName = sanitizeSegment(name, "Agent");
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    const ext = getFileExtension(file);

    const fileName = `${safeUserId}_${safeName}_${dateStr}.${ext}`;
    const profileDir = path.join(process.cwd(), "public", "profile");

    await mkdir(profileDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filePath = path.join(profileDir, fileName);

    await writeFile(filePath, buffer);

    return NextResponse.json({
      url: `/profile/${fileName}`,
      fileName,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Failed to save profile image." },
      { status: 500 }
    );
  }
}
