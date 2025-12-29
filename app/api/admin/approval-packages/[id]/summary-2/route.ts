import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET pivot table summary of all approved entries for a package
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

        // Get all approved entries for this package
        const entries = await prisma.procurementEntry.findMany({
            where: {
                packageId: id,
                reportSent: true,
                approvalStatus: "APPROVED",
            },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
                entryItems: {
                    select: {
                        id: true,
                        catalogItemId: true,
                        soLuong: true,
                        maThuoc: true,
                        tenThuoc: true,
                        hoatChat: true,
                    },
                },
            },
            orderBy: [
                { unit: { code: "asc" } },
            ],
        });

        // Get all catalog items for this package
        const catalogItems = await prisma.drugCatalogItem.findMany({
            where: { packageId: id },
            orderBy: [{ stt: "asc" }, { createdAt: "asc" }],
        });

        // Create a map of catalog items by ID and maThuoc
        const catalogMap = new Map();
        catalogItems.forEach(item => {
            catalogMap.set(item.id, item);
            if (item.maThuoc) {
                catalogMap.set(item.maThuoc, item);
            }
        });

        // Build unique drug list with quantities per unit
        const drugMap = new Map();

        entries.forEach(entry => {
            entry.entryItems.forEach(entryItem => {
                // Try to find catalog item
                const catalogItem = entryItem.catalogItemId
                    ? catalogMap.get(entryItem.catalogItemId)
                    : catalogMap.get(entryItem.maThuoc || "");

                const drugKey = catalogItem?.maThuoc || entryItem.maThuoc || entryItem.id;

                if (!drugMap.has(drugKey)) {
                    // Initialize drug entry
                    drugMap.set(drugKey, {
                        // Catalog item data
                        stt: catalogItem?.stt || null,
                        sttThongTu: catalogItem?.sttThongTu || null,
                        maThuoc: catalogItem?.maThuoc || entryItem.maThuoc || null,
                        tenThuoc: catalogItem?.tenThuoc || entryItem.tenThuoc || null,
                        hoatChat: catalogItem?.hoatChat || entryItem.hoatChat || null,
                        hamLuong: catalogItem?.hamLuong || null,
                        dangBaoChe: catalogItem?.dangBaoChe || null,
                        duongDung: catalogItem?.duongDung || null,
                        donViTinh: catalogItem?.donViTinh || null,
                        nhomTCKT: catalogItem?.nhomTCKT || null,
                        giaKeHoach: catalogItem?.giaKeHoach || null,

                        // Package-specific fields
                        thanhPhanThuoc: catalogItem?.thanhPhanThuoc || null,
                        tenViThuoc: catalogItem?.tenViThuoc || null,
                        tenDuocLieu: catalogItem?.tenDuocLieu || null,
                        tenKhoaHoc: catalogItem?.tenKhoaHoc || null,
                        boPhanDung: catalogItem?.boPhanDung || null,
                        phuongPhapCheBien: catalogItem?.phuongPhapCheBien || null,
                        tieuChuanChatLuong: catalogItem?.tieuChuanChatLuong || null,

                        // Unit quantities map
                        unitQuantities: {},
                    });
                }

                // Add quantity for this unit
                const drug = drugMap.get(drugKey);
                drug.unitQuantities[entry.unit.id] = entryItem.soLuong || 0;
            });
        });

        // Convert map to array and sort by STT
        const drugs = Array.from(drugMap.values()).sort((a, b) => {
            const sttA = a.stt || 999999;
            const sttB = b.stt || 999999;
            return sttA - sttB;
        });

        // Extract units list
        const units = entries.map(entry => entry.unit);

        return NextResponse.json({
            package: pkg,
            units: units,
            drugs: drugs,
            totalApprovedUnits: entries.length,
        });
    } catch (error) {
        console.error("Error fetching summary-2 data:", error);
        return NextResponse.json(
            { error: "Failed to fetch summary data" },
            { status: 500 }
        );
    }
}
