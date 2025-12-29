import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET /api/admin/proposal-campaigns - List all campaigns
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const campaigns = await prisma.proposalCampaign.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: { proposals: true },
                },
            },
        });

        return NextResponse.json(campaigns);
    } catch (error) {
        console.error("Error fetching campaigns:", error);
        return NextResponse.json(
            { error: "Failed to fetch campaigns" },
            { status: 500 }
        );
    }
}

// POST /api/admin/proposal-campaigns - Create new campaign
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, year, description, startDate, endDate } = body;

        // Validate required fields
        if (!name || !year || !startDate || !endDate) {
            return NextResponse.json(
                { error: "Name, year, start date, and end date are required" },
                { status: 400 }
            );
        }

        // Validate dates
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start >= end) {
            return NextResponse.json(
                { error: "End date must be after start date" },
                { status: 400 }
            );
        }

        // Create campaign
        const campaign = await prisma.proposalCampaign.create({
            data: {
                name,
                year: parseInt(year),
                description,
                startDate: start,
                endDate: end,
                isOpen: true,
            },
        });

        return NextResponse.json(campaign, { status: 201 });
    } catch (error) {
        console.error("Error creating campaign:", error);
        return NextResponse.json(
            { error: "Failed to create campaign" },
            { status: 500 }
        );
    }
}
