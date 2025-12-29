import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET all procurement packages
export async function GET() {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const packages = await prisma.procurementPackage.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: {
                        catalogItems: true,
                        procurementEntries: true
                    }
                }
            }
        });

        return NextResponse.json(packages);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch packages" },
            { status: 500 }
        );
    }
}

// POST create new package
export async function POST(request: Request) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const {
            code,
            name,
            type,
            active,
            procurementTime,
            startDate,
            showPlanPrice,
            enterSuggestedPrice,
            submissionDeadline,
        } = body;

        // Check if code already exists
        const existing = await prisma.procurementPackage.findUnique({
            where: { code },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Mã gói thầu đã tồn tại" },
                { status: 400 }
            );
        }

        const pkg = await prisma.procurementPackage.create({
            data: {
                code,
                name,
                type,
                active: active ?? true,
                procurementTime,
                startDate: startDate ? new Date(startDate) : null,
                showPlanPrice: showPlanPrice ?? true,
                enterSuggestedPrice: enterSuggestedPrice ?? false,
                submissionDeadline: submissionDeadline ? new Date(submissionDeadline) : null,
            },
        });

        return NextResponse.json(pkg, { status: 201 });
    } catch (error) {
        console.error("Error creating package:", error);
        return NextResponse.json(
            { error: "Failed to create package" },
            { status: 500 }
        );
    }
}
