import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET /api/user/reference-catalog/search - Search reference catalog
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const query = searchParams.get("q") || "";
        const limit = parseInt(searchParams.get("limit") || "20");

        if (!query || query.length < 2) {
            return NextResponse.json([]);
        }

        // Search in reference catalog (only ACTIVE items)
        const items = await prisma.referenceCatalog.findMany({
            where: {
                status: "ACTIVE",
                OR: [
                    { hoatChat: { contains: query, mode: "insensitive" } },
                    { hamLuong: { contains: query, mode: "insensitive" } },
                    { dangBaoChe: { contains: query, mode: "insensitive" } },
                ],
            },
            take: limit,
            orderBy: { hoatChat: "asc" },
        });

        return NextResponse.json(items);
    } catch (error) {
        console.error("Error searching catalog:", error);
        return NextResponse.json(
            { error: "Failed to search catalog" },
            { status: 500 }
        );
    }
}
