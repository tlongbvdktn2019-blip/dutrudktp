import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/catalog-proposals/[id]/bulk-review - Bulk approve/reject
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
        const { decisions } = body; // Array of { itemId, status, rejectionReason }

        if (!Array.isArray(decisions)) {
            return NextResponse.json(
                { error: "Decisions must be an array" },
                { status: 400 }
            );
        }

        const results = [];
        const newDrugsToCreate = [];

        for (const decision of decisions) {
            const { itemId, status, rejectionReason } = decision;

            // Validate
            if (!["APPROVED", "REJECTED"].includes(status)) {
                continue;
            }

            if (status === "REJECTED" && !rejectionReason) {
                continue;
            }

            // Get item
            const item = await prisma.proposalItem.findUnique({
                where: { id: itemId },
            });

            if (!item || item.proposalId !== id) {
                continue;
            }

            // Update item
            const updatedItem = await prisma.proposalItem.update({
                where: { id: itemId },
                data: {
                    status,
                    rejectionReason: status === "REJECTED" ? rejectionReason : null,
                    reviewedAt: new Date(),
                },
            });

            results.push(updatedItem);

            // Prepare new drug for catalog if approved
            if (status === "APPROVED" && item.isNewDrug) {
                newDrugsToCreate.push({
                    hoatChat: item.hoatChat,
                    hamLuong: item.hamLuong,
                    dangBaoChe: item.dangBaoChe,
                    duongDung: item.duongDung,
                    donViTinh: item.donViTinh,
                    nhomTCKT: item.nhomTCKT,
                    status: "ACTIVE",
                });
            }
        }

        // Create new drugs in reference catalog
        if (newDrugsToCreate.length > 0) {
            await prisma.referenceCatalog.createMany({
                data: newDrugsToCreate,
            });
        }

        return NextResponse.json({
            message: `Processed ${results.length} items`,
            results,
            newDrugsCreated: newDrugsToCreate.length,
        });
    } catch (error) {
        console.error("Error bulk reviewing:", error);
        return NextResponse.json(
            { error: "Failed to bulk review" },
            { status: 500 }
        );
    }
}
