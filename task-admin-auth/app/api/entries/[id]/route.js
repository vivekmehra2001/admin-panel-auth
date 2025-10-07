import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifyToken } from "@/utils/jwt";

const prisma = new PrismaClient();


export async function GET(req, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Entry ID is required" },
        { status: 400 }
      );
    }

    const entry = await prisma.entry.findUnique({
      where: { id },
      include: {
        category: true,
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!entry) {
      return NextResponse.json(
        { success: false, error: "Entry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: entry
    });

  } catch (error) {
    console.error("Get entry error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch entry" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  try {
    const { id } = params;
 
    const token = req.cookies.get('access_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Authorization token required" },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Entry ID is required" },
        { status: 400 }
      );
    }

    const existingEntry = await prisma.entry.findUnique({
      where: { id },
      select: { createdBy: true }
    });

    if (!existingEntry) {
      return NextResponse.json(
        { success: false, error: "Entry not found" },
        { status: 404 }
      );
    }

    if (existingEntry.createdBy !== decoded.userId) {
    
      return NextResponse.json(
        { success: false, error: "You don't have permission to update this entry" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      description,
      isPublished,
      images,
      videos,
      files,
      tags,
      categoryId
    } = body;

 
    if (title !== undefined) {
      if (!title || title.trim().length === 0) {
        return NextResponse.json(
          { success: false, error: "Title is required" },
          { status: 400 }
        );
      }
      if (title.length > 200) {
        return NextResponse.json(
          { success: false, error: "Title must be less than 200 characters" },
          { status: 400 }
        );
      }
    }

    if (description !== undefined && description && description.length > 1000) {
      return NextResponse.json(
        { success: false, error: "Description must be less than 1000 characters" },
        { status: 400 }
      );
    }

    if (categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: categoryId }
      });
      if (!category) {
        return NextResponse.json(
          { success: false, error: "Category not found" },
          { status: 400 }
        );
      }
    }

    const sanitizeUrlArray = (arr) =>
      (Array.isArray(arr) ? arr : [])
        .filter((v) => typeof v === "string" && v.trim().length > 0 && v !== "undefined")
        .map((v) => v.trim());


    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (isPublished !== undefined) updateData.isPublished = isPublished;
    if (images !== undefined) updateData.images = sanitizeUrlArray(images);
    if (videos !== undefined) updateData.videos = sanitizeUrlArray(videos);
    if (files !== undefined) updateData.files = sanitizeUrlArray(files);
    if (tags !== undefined)
      updateData.tags = (Array.isArray(tags) ? tags : [])
        .filter((t) => typeof t === "string" && t.trim().length > 0)
        .map((t) => t.trim());
    if (categoryId !== undefined) updateData.categoryId = categoryId || null;

    const updatedEntry = await prisma.entry.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: "Entry updated successfully",
      data: updatedEntry
    });

  } catch (error) {
    console.error("Update entry error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update entry" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = params;
  
    const token = req.cookies.get('access_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Authorization token required" },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Entry ID is required" },
        { status: 400 }
      );
    }

    const existingEntry = await prisma.entry.findUnique({
      where: { id },
      select: { createdBy: true }
    });

    if (!existingEntry) {
      return NextResponse.json(
        { success: false, error: "Entry not found" },
        { status: 404 }
      );
    }


    if (existingEntry.createdBy !== decoded.userId) {
 
      return NextResponse.json(
        { success: false, error: "You don't have permission to delete this entry" },
        { status: 403 }
      );
    }

    await prisma.entry.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: "Entry deleted successfully"
    });

  } catch (error) {
    console.error("Delete entry error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete entry" },
      { status: 500 }
    );
  }
}
