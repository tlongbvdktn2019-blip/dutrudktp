import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET detailed package information with all unit submissions
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Get package details
        const pkg = await prisma.procurementPackage.findUnique({
            where: { id },
        });

        if (!pkg) {
            return NextResponse.json({ error: "Package not found" }, { status: 404 });
        }

        // Get all entries for this package with unit information
        const entries = await prisma.procurementEntry.findMany({
            where: { packageId: id },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        phone: true,
                        contactPerson: true,
                    },
                },
                entryItems: {
                    select: {
                        id: true,
                        soLuong: true,
                        giaDungNghi: true,
                    },
                },
            },
            orderBy: [
                { reportSent: "desc" }, // Submitted first
                { updatedAt: "desc" },
            ],
        });

        // Calculate statistics
        const stats = {
            totalUnits: entries.length,
            draftUnits: entries.filter((e) => !e.reportSent && e.productCount > 0).length,
            submittedUnits: entries.filter((e) => e.reportSent).length,
            notStartedUnits: entries.filter((e) => e.productCount === 0).length,
        };

        return NextResponse.json({
            package: pkg,
            entries,
            stats,
        });
    } catch (error) {
        console.error("Error fetching package details:", error);
        return NextResponse.json(
            { error: "Failed to fetch package details" },
            { status: 500 }
        );
    }
}
