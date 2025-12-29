import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET /api/admin/reference-catalog - List all reference catalog items
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "50");
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "";

        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};

        if (search) {
            where.OR = [
                { hoatChat: { contains: search, mode: "insensitive" } },
                { hamLuong: { contains: search, mode: "insensitive" } },
                { dangBaoChe: { contains: search, mode: "insensitive" } },
            ];
        }

        if (status) {
            where.status = status;
        }

        // Get total count
        const total = await prisma.referenceCatalog.count({ where });

        // Get items
        const items = await prisma.referenceCatalog.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({
            items,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Error fetching reference catalog:", error);
        return NextResponse.json(
            { error: "Failed to fetch reference catalog" },
            { status: 500 }
        );
    }
}

// POST /api/admin/reference-catalog - Create new catalog item
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { hoatChat, hamLuong, dangBaoChe, duongDung, donViTinh, nhomTCKT } = body;

        // Validate required fields
        if (!hoatChat) {
            return NextResponse.json(
                { error: "Hoạt chất is required" },
                { status: 400 }
            );
        }

        // Create catalog item
        const item = await prisma.referenceCatalog.create({
            data: {
                hoatChat,
                hamLuong,
                dangBaoChe,
                duongDung,
                donViTinh,
                nhomTCKT,
                status: "ACTIVE",
            },
        });

        return NextResponse.json(item, { status: 201 });
    } catch (error) {
        console.error("Error creating catalog item:", error);
        return NextResponse.json(
            { error: "Failed to create catalog item" },
            { status: 500 }
        );
    }
}
