import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { generateExcelTemplate, getPackageTypeLabel } from "@/lib/excel-generator";

// GET single package
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const url = new URL(request.url);
        const action = url.searchParams.get("action");

        // Handle get catalog items
        if (action === "get-catalog") {
            const pkg = await prisma.procurementPackage.findUnique({
                where: { id },
            });

            if (!pkg) {
                return NextResponse.json({ error: "Package not found" }, { status: 404 });
            }

            const catalogItems = await prisma.drugCatalogItem.findMany({
                where: { packageId: id },
                orderBy: [
                    { stt: "asc" },
                    { createdAt: "asc" }
                ]
            });

            return NextResponse.json({
                package: pkg,
                catalogItems,
                count: catalogItems.length
            });
        }

        // Handle template download
        if (action === "download-template") {
            const pkg = await prisma.procurementPackage.findUnique({
                where: { id },
            });

            if (!pkg) {
                return NextResponse.json({ error: "Package not found" }, { status: 404 });
            }

            const buffer = generateExcelTemplate(pkg.type, pkg.name);
            const filename = `${pkg.code}_${getPackageTypeLabel(pkg.type)}_Template.xlsx`;

            return new NextResponse(new Uint8Array(buffer), {
                headers: {
                    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
                },
            });
        }

        // Regular GET
        const pkg = await prisma.procurementPackage.findUnique({
            where: { id },
            include: {
                catalogItems: true,
                _count: {
                    select: { procurementEntries: true }
                }
            }
        });

        if (!pkg) {
            return NextResponse.json({ error: "Package not found" }, { status: 404 });
        }

        return NextResponse.json(pkg);
    } catch (error) {
        console.error("Error fetching package:", error);
        return NextResponse.json(
            { error: "Failed to fetch package" },
            { status: 500 }
        );
    }
}

// PUT update package
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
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

        // Check if code is being changed and already exists
        if (code) {
            const existing = await prisma.procurementPackage.findFirst({
                where: {
                    code,
                    NOT: { id },
                },
            });

            if (existing) {
                return NextResponse.json(
                    { error: "Mã gói thầu đã tồn tại" },
                    { status: 400 }
                );
            }
        }

        const pkg = await prisma.procurementPackage.update({
            where: { id },
            data: {
                code,
                name,
                type,
                active,
                procurementTime,
                startDate: startDate ? new Date(startDate) : null,
                showPlanPrice,
                enterSuggestedPrice,
                submissionDeadline: submissionDeadline ? new Date(submissionDeadline) : null,
            },
        });

        return NextResponse.json(pkg);
    } catch (error) {
        console.error("Error updating package:", error);
        return NextResponse.json(
            { error: "Failed to update package" },
            { status: 500 }
        );
    }
}

// DELETE package (cascade delete all related data)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        // Check if package exists
        const pkg = await prisma.procurementPackage.findUnique({
            where: { id },
        });

        if (!pkg) {
            return NextResponse.json({ error: "Package not found" }, { status: 404 });
        }

        // Get all procurement entries for this package
        const entries = await prisma.procurementEntry.findMany({
            where: { packageId: id },
            select: { id: true }
        });

        // Delete all entry items for these entries
        if (entries.length > 0) {
            await prisma.entryItem.deleteMany({
                where: {
                    entryId: { in: entries.map(e => e.id) }
                }
            });

            // Delete all procurement entries
            await prisma.procurementEntry.deleteMany({
                where: { packageId: id }
            });
        }

        // Delete all catalog items
        await prisma.drugCatalogItem.deleteMany({
            where: { packageId: id }
        });

        // Finally, delete the package
        await prisma.procurementPackage.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Package deleted successfully" });
    } catch (error) {
        console.error("Error deleting package:", error);
        return NextResponse.json(
            { error: "Failed to delete package" },
            { status: 500 }
        );
    }
}
