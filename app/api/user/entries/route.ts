import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET user's procurement entries for active packages
export async function GET() {
    try {
        const session = await getServerSession();

        if (!session || !session.user.unitId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const unitId = session.user.unitId; // Now TypeScript knows it's not null

        // Get all active packages
        const activePackages = await prisma.procurementPackage.findMany({
            where: { active: true },
            select: {
                id: true,
                code: true,
                name: true,
                type: true,
                submissionDeadline: true,
            },
        });

        // Get existing entries for this unit
        const existingEntries = await prisma.procurementEntry.findMany({
            where: {
                unitId: unitId,
                packageId: {
                    in: activePackages.map(p => p.id),
                },
            },
            include: {
                package: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        type: true,
                        submissionDeadline: true,
                    },
                },
            },
        });

        // Create map of existing entries by packageId
        const existingEntriesMap = new Map(
            existingEntries.map(e => [e.packageId, e])
        );

        // Auto-create entries for packages that don't have one yet
        const entriesToCreate = activePackages
            .filter(pkg => !existingEntriesMap.has(pkg.id))
            .map(pkg => ({
                packageId: pkg.id,
                unitId: unitId,
                productCount: 0,
                totalValue: 0,
                version: 1,
                approvalStatus: "PENDING" as const,
                reportSent: false,
            }));

        if (entriesToCreate.length > 0) {
            await prisma.procurementEntry.createMany({
                data: entriesToCreate,
            });
        }

        // Fetch all entries again (including newly created ones)
        const allEntries = await prisma.procurementEntry.findMany({
            where: {
                unitId: unitId,
                packageId: {
                    in: activePackages.map(p => p.id),
                },
            },
            include: {
                package: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        type: true,
                        submissionDeadline: true,
                    },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        // Enrich entries with expirationDate from package.submissionDeadline
        const enrichedEntries = allEntries.map(entry => ({
            ...entry,
            expirationDate: entry.package.submissionDeadline,
        }));

        return NextResponse.json(enrichedEntries);
    } catch (error) {
        console.error("Error fetching entries:", error);
        return NextResponse.json(
            { error: "Failed to fetch entries" },
            { status: 500 }
        );
    }
}

// POST actions for entries
export async function POST(request: Request) {
    try {
        const session = await getServerSession();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { action, entryId, packageId } = body;

        // Get catalog items for a package (with entry data if exists)
        if (action === "get-catalog-items" && packageId) {
            const items = await prisma.drugCatalogItem.findMany({
                where: { packageId },
                orderBy: [{ stt: "asc" }, { createdAt: "asc" }],
            });

            // Also get entry items if entryId provided
            let entryItemsMap = new Map();
            if (entryId) {
                const entryItems = await prisma.entryItem.findMany({
                    where: { entryId },
                });

                // Map by catalogItemId or maThuoc
                entryItems.forEach(ei => {
                    if (ei.catalogItemId) {
                        entryItemsMap.set(ei.catalogItemId, ei);
                    } else if (ei.maThuoc) {
                        entryItemsMap.set(ei.maThuoc, ei);
                    }
                });
            }

            // Merge catalog items with entry items
            const mergedItems = items.map(item => {
                const entryItem = entryItemsMap.get(item.id) || entryItemsMap.get(item.maThuoc || '');
                return {
                    ...item,
                    // Preserve catalog quantity as separate field
                    soLuongKeHoach: item.soLuong,
                    // Entry data
                    soLuong: entryItem?.soLuong ?? null,
                    soLuongDaSuDung: entryItem?.soLuongDaSuDung ?? null,
                    giaDungNghi: entryItem?.giaDungNghi ?? null,
                    giaiTrinhVuot: entryItem?.giaiTrinhVuot ?? null,
                    ghiChuEntry: entryItem?.ghiChu ?? null,
                };
            });

            return NextResponse.json(mergedItems);
        }

        // Submit report
        if (action === "submit-report" && entryId) {
            const entry = await prisma.procurementEntry.update({
                where: { id: entryId },
                data: {
                    reportSent: true,
                    sentTime: new Date(),
                },
            });

            return NextResponse.json(entry);
        }

        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to process request" },
            { status: 500 }
        );
    }
}
