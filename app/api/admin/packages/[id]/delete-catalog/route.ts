import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// DELETE all catalog items for a package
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

        // Verify package exists
        const pkg = await prisma.procurementPackage.findUnique({
            where: { id },
        });

        if (!pkg) {
            return NextResponse.json(
                { error: "Package not found" },
                { status: 404 }
            );
        }

        // Delete all catalog items for this package
        const result = await prisma.drugCatalogItem.deleteMany({
            where: { packageId: id },
        });

        return NextResponse.json({
            success: true,
            count: result.count,
            message: `Đã xóa ${result.count} mục danh mục`,
        });
    } catch (error) {
        console.error("Error deleting all catalog items:", error);
        return NextResponse.json(
            { error: "Failed to delete catalog items" },
            { status: 500 }
        );
    }
}
