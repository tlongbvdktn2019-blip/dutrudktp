import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// POST approve or reject an entry
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id: packageId } = await params;
        const body = await request.json();
        const { entryId, approvalStatus, approvalNotes } = body;

        if (!entryId || !approvalStatus) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        if (!["APPROVED", "REJECTED"].includes(approvalStatus)) {
            return NextResponse.json(
                { error: "Invalid approval status" },
                { status: 400 }
            );
        }

        // Verify entry belongs to this package
        const entry = await prisma.procurementEntry.findFirst({
            where: {
                id: entryId,
                packageId: packageId,
            },
        });

        if (!entry) {
            return NextResponse.json(
                { error: "Entry not found" },
                { status: 404 }
            );
        }

        // Update entry approval status
        const updatedEntry = await prisma.procurementEntry.update({
            where: { id: entryId },
            data: {
                approvalStatus: approvalStatus,
                approvalNotes: approvalNotes || null,
                updatedAt: new Date(),
            },
        });

        return NextResponse.json({
            message: "Approval status updated successfully",
            entry: updatedEntry,
        });
    } catch (error) {
        console.error("Error updating approval status:", error);
        return NextResponse.json(
            { error: "Failed to update approval status" },
            { status: 500 }
        );
    }
}
