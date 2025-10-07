import { prisma } from "@/lib/prisma"

export async function GET() {
  const entries = await prisma.entry.findMany({
    include: { category: true, creator: true },
  })
  return Response.json(entries)
}

