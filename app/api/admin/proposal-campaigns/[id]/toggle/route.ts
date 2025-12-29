import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/proposal-campaigns/[id]/toggle - Toggle campaign open/close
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

        // Get campaign
        const campaign = await prisma.proposalCampaign.findUnique({
            where: { id },
        });

        if (!campaign) {
            return NextResponse.json(
                { error: "Campaign not found" },
                { status: 404 }
            );
        }

        // Toggle isOpen status
        const updatedCampaign = await prisma.proposalCampaign.update({
            where: { id },
            data: { isOpen: !campaign.isOpen },
        });

        return NextResponse.json(updatedCampaign);
    } catch (error) {
        console.error("Error toggling campaign:", error);
        return NextResponse.json(
            { error: "Failed to toggle campaign" },
            { status: 500 }
        );
    }
}
