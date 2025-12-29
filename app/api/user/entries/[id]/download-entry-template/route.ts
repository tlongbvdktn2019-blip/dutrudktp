import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import { generateEntryTemplate } from "@/lib/entry-template-generator";

// GET - Download entry template for a specific entry
export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || !session.user.unitId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await context.params;

        // Get entry and verify user owns it
        const entry = await prisma.procurementEntry.findUnique({
            where: { id },
            include: {
                package: {
                    select: {
                        id: true,
                        name: true,
                        type: true,
                    },
                },
            },
        });

        if (!entry) {
            return NextResponse.json({ error: "Entry not found" }, { status: 404 });
        }

        // Verify user owns this entry
        if (entry.unitId !== session.user.unitId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Get catalog items for package
        const catalogItems = await prisma.drugCatalogItem.findMany({
            where: { packageId: entry.package.id },
            orderBy: [{ stt: "asc" }, { createdAt: "asc" }],
        });

        if (catalogItems.length === 0) {
            return NextResponse.json(
                { error: "No catalog items found for this package" },
                { status: 404 }
            );
        }

        // Generate Excel template
        const excelBuffer = generateEntryTemplate(
            entry.package.type,
            entry.package.name,
            catalogItems
        );

        // Return file
        const fileName = `DuTru_${entry.package.name}_${new Date().toISOString().split('T')[0]}.xlsx`;

        return new NextResponse(new Uint8Array(excelBuffer), {
            headers: {
                "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
            },
        });
    } catch (error) {
        console.error("Error generating entry template:", error);
        return NextResponse.json(
            { error: "Failed to generate template" },
            { status: 500 }
        );
    }
}
