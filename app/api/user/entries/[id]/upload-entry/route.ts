import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";
import { parseEntryExcel } from "@/lib/entry-import";

// POST - Upload entry data from Excel
export async function POST(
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

        // Parse form data
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Validate file type
        if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
            return NextResponse.json(
                { error: "Invalid file type. Please upload .xlsx or .xls file" },
                { status: 400 }
            );
        }

        // Convert file to buffer
        const buffer = Buffer.from(await file.arrayBuffer());

        // Parse Excel
        const { items, errors } = parseEntryExcel(buffer, entry.package.type);

        if (errors.length > 0) {
            return NextResponse.json(
                { error: "Validation errors", details: errors },
                { status: 400 }
            );
        }

        if (items.length === 0) {
            return NextResponse.json(
                { error: "No valid entry data found in file" },
                { status: 400 }
            );
        }

        // Get catalog items to map maThuoc to catalogItemId
        const catalogItems = await prisma.drugCatalogItem.findMany({
            where: { packageId: entry.package.id },
            select: { id: true, maThuoc: true, giaKeHoach: true },
        });

        const catalogMap = new Map(
            catalogItems.map(item => [item.maThuoc, item])
        );

        // Delete existing entry items for this entry
        await prisma.entryItem.deleteMany({
            where: { entryId: id },
        });

        // Create new entry items
        const entryItemsToCreate = items.map(item => {
            const catalogItem = catalogMap.get(item.maThuoc);

            return {
                entryId: id,
                catalogItemId: catalogItem?.id,
                maThuoc: item.maThuoc,
                soLuong: item.soLuong,
                soLuongDaSuDung: item.soLuongDaSuDung,
                giaDungNghi: item.giaDungNghi,
                giaiTrinhVuot: item.giaiTrinhVuot,
                ghiChu: item.ghiChu,
            };
        });

        await prisma.entryItem.createMany({
            data: entryItemsToCreate,
        });

        // Calculate totals
        let productCount = 0;
        let totalValue = 0;

        for (const item of items) {
            if (item.soLuong && item.soLuong > 0) {
                productCount++;

                const catalogItem = catalogMap.get(item.maThuoc);
                const unitPrice = item.giaDungNghi ?? catalogItem?.giaKeHoach ?? 0;
                totalValue += item.soLuong * unitPrice;
            }
        }

        // Update entry with calculated values
        await prisma.procurementEntry.update({
            where: { id },
            data: {
                productCount,
                totalValue,
            },
        });

        return NextResponse.json({
            success: true,
            message: `Đã nhập ${items.length} mục dự trù`,
            productCount,
            totalValue,
        });
    } catch (error) {
        console.error("Error uploading entry:", error);
        return NextResponse.json(
            { error: "Failed to upload entry" },
            { status: 500 }
        );
    }
}
