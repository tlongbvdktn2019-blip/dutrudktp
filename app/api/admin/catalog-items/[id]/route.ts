import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// PUT update catalog item
export async function PUT(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await context.params;
        const body = await request.json();

        // Remove id and packageId from update data to prevent modification
        const { id: _, packageId: __, ...updateData } = body;

        const catalogItem = await prisma.drugCatalogItem.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json(catalogItem);
    } catch (error) {
        console.error("Error updating catalog item:", error);
        return NextResponse.json(
            { error: "Failed to update catalog item" },
            { status: 500 }
        );
    }
}

// DELETE catalog item
export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await context.params;

        await prisma.drugCatalogItem.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Catalog item deleted successfully" });
    } catch (error) {
        console.error("Error deleting catalog item:", error);
        return NextResponse.json(
            { error: "Failed to delete catalog item" },
            { status: 500 }
        );
    }
}
