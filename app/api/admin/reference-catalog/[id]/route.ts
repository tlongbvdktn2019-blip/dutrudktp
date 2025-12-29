import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/admin/reference-catalog/[id] - Get single catalog item
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        const item = await prisma.referenceCatalog.findUnique({
            where: { id },
        });

        if (!item) {
            return NextResponse.json(
                { error: "Catalog item not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(item);
    } catch (error) {
        console.error("Error fetching catalog item:", error);
        return NextResponse.json(
            { error: "Failed to fetch catalog item" },
            { status: 500 }
        );
    }
}

// PUT /api/admin/reference-catalog/[id] - Update catalog item
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const { hoatChat, hamLuong, dangBaoChe, duongDung, donViTinh, nhomTCKT, status } = body;

        // Check if item exists
        const existingItem = await prisma.referenceCatalog.findUnique({
            where: { id },
        });

        if (!existingItem) {
            return NextResponse.json(
                { error: "Catalog item not found" },
                { status: 404 }
            );
        }

        // Update catalog item
        const item = await prisma.referenceCatalog.update({
            where: { id },
            data: {
                hoatChat,
                hamLuong,
                dangBaoChe,
                duongDung,
                donViTinh,
                nhomTCKT,
                status,
            },
        });

        return NextResponse.json(item);
    } catch (error) {
        console.error("Error updating catalog item:", error);
        return NextResponse.json(
            { error: "Failed to update catalog item" },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/reference-catalog/[id] - Soft delete (set to INACTIVE)
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        // Check if item exists
        const existingItem = await prisma.referenceCatalog.findUnique({
            where: { id },
        });

        if (!existingItem) {
            return NextResponse.json(
                { error: "Catalog item not found" },
                { status: 404 }
            );
        }

        // Soft delete by setting status to INACTIVE
        const item = await prisma.referenceCatalog.update({
            where: { id },
            data: { status: "INACTIVE" },
        });

        return NextResponse.json(item);
    } catch (error) {
        console.error("Error deleting catalog item:", error);
        return NextResponse.json(
            { error: "Failed to delete catalog item" },
            { status: 500 }
        );
    }
}
