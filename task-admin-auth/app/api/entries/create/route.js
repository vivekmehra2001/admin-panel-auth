import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; 
import { verifyToken } from "@/utils/jwt"; 

export async function POST(req) {
  try {
    const token = req.headers.get("authorization")?.split(" ")[1];
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = verifyToken(token); 
    if (!decoded?.userId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      isPublished,
      images = [],
      videos = [],
      files = [],
      tags = [],
      categoryId,
    } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const newEntry = await prisma.entry.create({
      data: {
        title,
        description,
        isPublished: isPublished ?? false,
        images,
        videos,
        files,
        tags,
        categoryId: categoryId || null,
        createdBy: decoded.userId,
      },
    });

    return NextResponse.json(
      { message: "Entry created successfully", entry: newEntry },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Entry Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

