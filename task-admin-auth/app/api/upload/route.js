import { NextResponse } from "next/server";
import { s3 } from "@/lib/s3";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";


const generateFilename = (originalName) => {
  const timestamp = Date.now();
  const random = Math.round(Math.random() * 1e9);
  const ext = path.extname(originalName || "").toLowerCase() || "";
  return `${timestamp}-${random}${ext}`;
};

const saveToLocal = async (file, fileType) => {
  const buffer = Buffer.from(await file.arrayBuffer());
  const uploadsDir = path.join(process.cwd(), "public", "uploads", fileType);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const filename = generateFilename(file.name || "upload");
  const filePath = path.join(uploadsDir, filename);
  fs.writeFileSync(filePath, buffer);
  const relativeUrl = `/uploads/${fileType}/${filename}`;
  return {
    filename,
    originalName: file.name,
    path: filePath,
    size: buffer.length,
    mimetype: file.type,
    url: relativeUrl,
  };
};


const uploadToS3 = async (file, fileType) => {
  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = generateFilename(file.name || "upload");
  const key = `${fileType}/${filename}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    })
  );
  const url = `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  return {
    filename,
    originalName: file.name,
    path: key,
    size: buffer.length,
    mimetype: file.type,
    url,
  };
};


const processFiles = async (files, fileType) => {
  const out = [];
  for (const file of files) {
    if (!file || typeof file.arrayBuffer !== "function") continue;
    try {
      const saved =
        process.env.NODE_ENV === "development"
          ? await saveToLocal(file, fileType)
          : await uploadToS3(file, fileType);
      out.push(saved);
    } catch (err) {
      console.error(`Failed processing ${fileType} file`, err);
    }
  }
  return out;
};

export const POST = async (req) => {
  try {
    const formData = await req.formData();

    const results = { images: [], videos: [], files: [] };

    const imageFiles = formData.getAll("images");
    if (imageFiles?.length) results.images = await processFiles(imageFiles, "images");

    const videoFiles = formData.getAll("videos");
    if (videoFiles?.length) results.videos = await processFiles(videoFiles, "videos");

    const docFiles = formData.getAll("files");
    if (docFiles?.length) results.files = await processFiles(docFiles, "files");

    const total = results.images.length + results.videos.length + results.files.length;
    console.log("Upload results:", results);
    console.log("Total files uploaded:", total);
    
    if (total === 0) {
      return NextResponse.json({ success: false, error: "No files uploaded" }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: `${total} file(s) uploaded`, data: results });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ success: false, error: "Upload failed" }, { status: 500 });
  }
};
