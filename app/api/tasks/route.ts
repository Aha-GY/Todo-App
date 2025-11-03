import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/session"
import prisma from "@/lib/prisma"

// GET /api/tasks?q=&page=&pageSize=
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const searchParams = request.nextUrl.searchParams
  const q = searchParams.get("q") || ""
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10))
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(searchParams.get("pageSize") || "10", 10)))

  const offset = (page - 1) * pageSize

  const items = await prisma.task.findMany({
    where: {
      userId: session.userId,
      title: {
        contains: q,
        mode: "insensitive",
      },
    },
    orderBy: { createdAt: "desc" },
    take: pageSize,
    skip: offset,
  })

  const total = await prisma.task.count({
    where: {
      userId: session.userId,
      title: {
        contains: q,
        mode: "insensitive",
      },
    },
  })

  const totalPages = Math.ceil(total / pageSize)

  return NextResponse.json({
    items,
    page,
    pageSize,
    total,
    totalPages,
  })
}

// POST /api/tasks
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { title } = body

  if (!title || typeof title !== "string") {
    return NextResponse.json({ error: "Title is required" }, { status: 400 })
  }

  const trimmedTitle = title.trim()
  if (trimmedTitle.length === 0 || trimmedTitle.length > 200) {
    return NextResponse.json({ error: "Title must be between 1 and 200 characters" }, { status: 400 })
  }

  const task = await prisma.task.create({
    data: {
      title: trimmedTitle,
      userId: session.userId,
    },
  })

  return NextResponse.json(task, { status: 201 })
}
