import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET all packages with approval statistics
export async function GET() {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get all packages
        const packages = await prisma.procurementPackage.findMany({
            include: {
                procurementEntries: {
                    select: {
                        id: true,
                        reportSent: true,
                        productCount: true,
                        unitId: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        // Calculate statistics for each package
        const packagesWithStats = packages.map((pkg) => {
            const entries = pkg.procurementEntries;

            // Count units with draft data (has data but not submitted)
            const draftUnitsCount = entries.filter(
                (e) => !e.reportSent && e.productCount > 0
            ).length;

            // Count units that submitted
            const submittedUnitsCount = entries.filter((e) => e.reportSent).length;

            // Total units with entries
            const totalUnitsCount = entries.length;

            // Remove entries from response
            const { procurementEntries, ...packageData } = pkg;

            return {
                ...packageData,
                draftUnitsCount,
                submittedUnitsCount,
                totalUnitsCount,
            };
        });

        return NextResponse.json(packagesWithStats);
    } catch (error) {
        console.error("Error fetching approval packages:", error);
        return NextResponse.json(
            { error: "Failed to fetch approval packages" },
            { status: 500 }
        );
    }
}
