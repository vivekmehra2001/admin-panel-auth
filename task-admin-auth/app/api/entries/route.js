import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifyToken } from "@/utils/jwt";

const prisma = new PrismaClient();

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";
    const isPublished = searchParams.get("isPublished");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    const skip = (page - 1) * limit;

    const where = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { tags: { has: search } }
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (isPublished !== null && isPublished !== undefined) {
      where.isPublished = isPublished === "true";
    }

 
    const orderBy = {};
    orderBy[sortBy] = sortOrder;

    const [entries, total] = await Promise.all([
      prisma.entry.findMany({
        where,
        include: {
          category: true,
          creator: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy,
        skip,
        take: limit
      }),
      prisma.entry.count({ where })
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: entries,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error("Get entries error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch entries" },
      { status: 500 }
    );
  }
}


export async function POST(req) {
  try {
    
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

    const body = await req.json();
    console.log("Received entry data:", body);
    
    const {
      title,
      description,
      isPublished = false,
      images = [],
      videos = [],
      files = [],
      tags = [],
      categoryId
    } = body;
    
    console.log("Parsed images:", images);
    console.log("Parsed videos:", videos);
    console.log("Parsed files:", files);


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

    if (description && description.length > 1000) {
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

    const sanitizedImages = sanitizeUrlArray(images);
    const sanitizedVideos = sanitizeUrlArray(videos);
    const sanitizedFiles = sanitizeUrlArray(files);
    
    console.log("Sanitized images:", sanitizedImages);
    console.log("Sanitized videos:", sanitizedVideos);
    console.log("Sanitized files:", sanitizedFiles);

    const newEntry = await prisma.entry.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        isPublished,
        images: sanitizedImages,
        videos: sanitizedVideos,
        files: sanitizedFiles,
        tags: (Array.isArray(tags) ? tags : [])
          .filter((t) => typeof t === "string" && t.trim().length > 0)
          .map((t) => t.trim()),
        categoryId: categoryId || null,
        createdBy: decoded.userId
      },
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

    return NextResponse.json(
      {
        success: true,
        message: "Entry created successfully",
        data: newEntry
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create entry error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create entry" },
      { status: 500 }
    );
  }
}