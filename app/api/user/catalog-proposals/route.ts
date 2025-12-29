import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET /api/user/catalog-proposals - List user's proposals
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || !session.user.unitId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const proposals = await prisma.catalogProposal.findMany({
            where: { unitId: session.user.unitId },
            include: {
                campaign: true,
                _count: {
                    select: { items: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(proposals);
    } catch (error) {
        console.error("Error fetching user proposals:", error);
        return NextResponse.json(
            { error: "Failed to fetch proposals" },
            { status: 500 }
        );
    }
}

// POST /api/user/catalog-proposals - Create new proposal
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || !session.user.unitId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { campaignId } = body;

        if (!campaignId) {
            return NextResponse.json(
                { error: "Campaign ID is required" },
                { status: 400 }
            );
        }

        // Check if campaign exists and is open
        const campaign = await prisma.proposalCampaign.findUnique({
            where: { id: campaignId },
        });

        if (!campaign) {
            return NextResponse.json(
                { error: "Campaign not found" },
                { status: 404 }
            );
        }

        if (!campaign.isOpen) {
            return NextResponse.json(
                { error: "Campaign is closed" },
                { status: 400 }
            );
        }

        // Get unit info
        const unit = await prisma.unit.findUnique({
            where: { id: session.user.unitId },
        });

        if (!unit) {
            return NextResponse.json(
                { error: "Unit not found" },
                { status: 404 }
            );
        }

        // Generate unique code
        const proposalCount = await prisma.catalogProposal.count({
            where: { campaignId },
        });
        const code = `DX${campaign.year}-${unit.code}-${(proposalCount + 1).toString().padStart(3, "0")}`;

        // Create proposal
        const proposal = await prisma.catalogProposal.create({
            data: {
                campaignId,
                unitId: session.user.unitId,
                code,
                status: "DRAFT",
            },
            include: {
                campaign: true,
                unit: true,
            },
        });

        return NextResponse.json(proposal, { status: 201 });
    } catch (error) {
        console.error("Error creating proposal:", error);
        return NextResponse.json(
            { error: "Failed to create proposal" },
            { status: 500 }
        );
    }
}
