import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/admin/proposal-campaigns/[id] - Get campaign details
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

        const campaign = await prisma.proposalCampaign.findUnique({
            where: { id },
            include: {
                proposals: {
                    include: {
                        unit: true,
                        _count: {
                            select: { items: true },
                        },
                    },
                },
            },
        });

        if (!campaign) {
            return NextResponse.json(
                { error: "Campaign not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(campaign);
    } catch (error) {
        console.error("Error fetching campaign:", error);
        return NextResponse.json(
            { error: "Failed to fetch campaign" },
            { status: 500 }
        );
    }
}

// PUT /api/admin/proposal-campaigns/[id] - Update campaign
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
        const { name, year, description, startDate, endDate, isOpen } = body;

        // Check if campaign exists
        const existingCampaign = await prisma.proposalCampaign.findUnique({
            where: { id },
        });

        if (!existingCampaign) {
            return NextResponse.json(
                { error: "Campaign not found" },
                { status: 404 }
            );
        }

        // Validate dates if provided
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);

            if (start >= end) {
                return NextResponse.json(
                    { error: "End date must be after start date" },
                    { status: 400 }
                );
            }
        }

        // Update campaign
        const campaign = await prisma.proposalCampaign.update({
            where: { id },
            data: {
                name,
                year: year ? parseInt(year) : undefined,
                description,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                isOpen,
            },
        });

        return NextResponse.json(campaign);
    } catch (error) {
        console.error("Error updating campaign:", error);
        return NextResponse.json(
            { error: "Failed to update campaign" },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/proposal-campaigns/[id] - Delete campaign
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

        // Check if campaign has proposals
        const proposalCount = await prisma.catalogProposal.count({
            where: { campaignId: id },
        });

        if (proposalCount > 0) {
            return NextResponse.json(
                { error: "Cannot delete campaign with existing proposals" },
                { status: 400 }
            );
        }

        await prisma.proposalCampaign.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Campaign deleted successfully" });
    } catch (error) {
        console.error("Error deleting campaign:", error);
        return NextResponse.json(
            { error: "Failed to delete campaign" },
            { status: 500 }
        );
    }
}
