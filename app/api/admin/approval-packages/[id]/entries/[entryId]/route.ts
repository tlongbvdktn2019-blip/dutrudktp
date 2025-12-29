import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string; entryId: string }> }
) {
    try {
        const session = await getServerSession();

        if (!session || session.user.role !== "ADMIN") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id, entryId } = await params;

        // Get entry with full details
        const entry = await prisma.procurementEntry.findUnique({
            where: { id: entryId },
            include: {
                unit: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        phone: true,
                        contactPerson: true,
                        address: true,
                    },
                },
                package: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                        type: true,
                        showPlanPrice: true,
                    },
                },
                entryItems: {
                    select: {
                        id: true,
                        catalogItemId: true,
                        soLuong: true,
                        soLuongDaSuDung: true,
                        giaDungNghi: true,
                        giaiTrinhVuot: true,
                        ghiChu: true,
                        maThuoc: true,
                        tenThuoc: true,
                        hoatChat: true,
                    },
                },
            },
        });

        if (!entry) {
            return NextResponse.json({ error: "Entry not found" }, { status: 404 });
        }

        // Verify entry belongs to the specified package
        if (entry.packageId !== id) {
            return NextResponse.json({ error: "Entry does not belong to this package" }, { status: 400 });
        }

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

        // Merge entry items with catalog items
        const mergedItems = entry.entryItems.map(entryItem => {
            // Try to find catalog item by catalogItemId first, then by maThuoc
            const catalogItem = entryItem.catalogItemId
                ? catalogMap.get(entryItem.catalogItemId)
                : catalogMap.get(entryItem.maThuoc || "");

            return {
                // Entry item data
                id: entryItem.id,
                soLuong: entryItem.soLuong,
                soLuongDaSuDung: entryItem.soLuongDaSuDung,
                giaDungNghi: entryItem.giaDungNghi,
                giaiTrinhVuot: entryItem.giaiTrinhVuot,
                ghiChu: entryItem.ghiChu,

                // Catalog item data (full details)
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
                soLuongKeHoach: catalogItem?.soLuong || null,

                // Package-specific fields
                thanhPhanThuoc: catalogItem?.thanhPhanThuoc || null,
                tenViThuoc: catalogItem?.tenViThuoc || null,
                tenDuocLieu: catalogItem?.tenDuocLieu || null,
                tenKhoaHoc: catalogItem?.tenKhoaHoc || null,
                boPhanDung: catalogItem?.boPhanDung || null,
                phuongPhapCheBien: catalogItem?.phuongPhapCheBien || null,
                tieuChuanChatLuong: catalogItem?.tieuChuanChatLuong || null,
            };
        });

        // Sort by stt
        mergedItems.sort((a, b) => {
            const sttA = a.stt || 999999;
            const sttB = b.stt || 999999;
            return sttA - sttB;
        });

        return NextResponse.json({
            entry: {
                id: entry.id,
                version: entry.version,
                reportSent: entry.reportSent,
                sentTime: entry.sentTime,
                approvalStatus: entry.approvalStatus,
                approvalNotes: entry.approvalNotes,
                productCount: entry.productCount,
                totalValue: entry.totalValue,
                updatedAt: entry.updatedAt,
            },
            unit: entry.unit,
            package: entry.package,
            items: mergedItems,
        });
    } catch (error) {
        console.error("Error fetching entry details:", error);
        return NextResponse.json(
            { error: "Failed to fetch entry details" },
            { status: 500 }
        );
    }
}
