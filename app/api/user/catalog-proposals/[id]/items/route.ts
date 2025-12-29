import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/user/catalog-proposals/[id]/items - List items in proposal
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || !session.user.unitId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        // Verify proposal belongs to user's unit
        const proposal = await prisma.catalogProposal.findUnique({
            where: { id },
        });

        if (!proposal || proposal.unitId !== session.user.unitId) {
            return NextResponse.json(
                { error: "Proposal not found" },
                { status: 404 }
            );
        }

        const items = await prisma.proposalItem.findMany({
            where: { proposalId: id },
            include: {
                reference: true,
            },
            orderBy: { createdAt: "asc" },
        });

        return NextResponse.json(items);
    } catch (error) {
        console.error("Error fetching items:", error);
        return NextResponse.json(
            { error: "Failed to fetch items" },
            { status: 500 }
        );
    }
}

// POST /api/user/catalog-proposals/[id]/items - Add item to proposal
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || !session.user.unitId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const { referenceId, isNewDrug, hoatChat, hamLuong, dangBaoChe, duongDung, donViTinh, nhomTCKT } = body;

        // Verify proposal belongs to user's unit and is DRAFT
        const proposal = await prisma.catalogProposal.findUnique({
            where: { id },
        });

        if (!proposal || proposal.unitId !== session.user.unitId) {
            return NextResponse.json(
                { error: "Proposal not found" },
                { status: 404 }
            );
        }

        if (proposal.status !== "DRAFT") {
            return NextResponse.json(
                { error: "Cannot modify submitted proposal" },
                { status: 400 }
            );
        }

        // Validate required fields
        if (!hoatChat) {
            return NextResponse.json(
                { error: "Hoạt chất is required" },
                { status: 400 }
            );
        }

        // Create item
        const item = await prisma.proposalItem.create({
            data: {
                proposalId: id,
                referenceId,
                isNewDrug: isNewDrug || false,
                hoatChat,
                hamLuong,
                dangBaoChe,
                duongDung,
                donViTinh,
                nhomTCKT,
                status: "PENDING",
            },
            include: {
                reference: true,
            },
        });

        return NextResponse.json(item, { status: 201 });
    } catch (error) {
        console.error("Error adding item:", error);
        return NextResponse.json(
            { error: "Failed to add item" },
            { status: 500 }
        );
    }
}
