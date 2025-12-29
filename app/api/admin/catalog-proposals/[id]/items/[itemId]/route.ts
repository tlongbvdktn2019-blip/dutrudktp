import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/catalog-proposals/[id]/items/[itemId] - Approve/Reject item
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; itemId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id, itemId } = await params;
        const body = await request.json();
        const { status, rejectionReason } = body;

        // Validate status
        if (!status || !["APPROVED", "REJECTED"].includes(status)) {
            return NextResponse.json(
                { error: "Invalid status" },
                { status: 400 }
            );
        }

        // If rejected, require rejection reason
        if (status === "REJECTED" && !rejectionReason) {
            return NextResponse.json(
                { error: "Rejection reason is required" },
                { status: 400 }
            );
        }

        // Get the item
        const item = await prisma.proposalItem.findUnique({
            where: { id: itemId },
        });

        if (!item || item.proposalId !== id) {
            return NextResponse.json(
                { error: "Item not found" },
                { status: 404 }
            );
        }

        // Update item status
        const updatedItem = await prisma.proposalItem.update({
            where: { id: itemId },
            data: {
                status,
                rejectionReason: status === "REJECTED" ? rejectionReason : null,
                reviewedAt: new Date(),
            },
        });

        // If approved and is a new drug, create in reference catalog
        if (status === "APPROVED" && item.isNewDrug) {
            await prisma.referenceCatalog.create({
                data: {
                    hoatChat: item.hoatChat,
                    hamLuong: item.hamLuong,
                    dangBaoChe: item.dangBaoChe,
                    duongDung: item.duongDung,
                    donViTinh: item.donViTinh,
                    nhomTCKT: item.nhomTCKT,
                    status: "ACTIVE",
                },
            });
        }

        return NextResponse.json(updatedItem);
    } catch (error) {
        console.error("Error reviewing item:", error);
        return NextResponse.json(
            { error: "Failed to review item" },
            { status: 500 }
        );
    }
}
