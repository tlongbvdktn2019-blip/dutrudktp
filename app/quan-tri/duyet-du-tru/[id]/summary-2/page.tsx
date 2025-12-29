"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download } from "lucide-react";
import { getPackageTypeLabel } from "@/lib/excel-generator";

type DrugData = {
    stt: number | null;
    sttThongTu: string | null;
    maThuoc: string | null;
    tenThuoc: string | null;
    hoatChat: string | null;
    hamLuong: string | null;
    dangBaoChe: string | null;
    duongDung: string | null;
    donViTinh: string | null;
    nhomTCKT: string | null;
    giaKeHoach: number | null;
    thanhPhanThuoc: string | null;
    tenViThuoc: string | null;
    tenDuocLieu: string | null;
    tenKhoaHoc: string | null;
    boPhanDung: string | null;
    phuongPhapCheBien: string | null;
    tieuChuanChatLuong: string | null;
    unitQuantities: { [unitId: string]: number };
};

type UnitInfo = {
    id: string;
    code: string;
    name: string;
};

type PackageDetails = {
    id: string;
    code: string;
    name: string;
    type: string;
    showPlanPrice: boolean;
};

type Summary2Data = {
    package: PackageDetails;
    units: UnitInfo[];
    drugs: DrugData[];
    totalApprovedUnits: number;
};

export default function Summary2Page({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [data, setData] = useState<Summary2Data | null>(null);
    const [loading, setLoading] = useState(true);
    const [packageId, setPackageId] = useState("");

    useEffect(() => {
        params.then((resolvedParams) => {
            setPackageId(resolvedParams.id);
            fetchSummaryData(resolvedParams.id);
        });
    }, []);

    const fetchSummaryData = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/approval-packages/${id}/summary-2`);
            if (res.ok) {
                const result = await res.json();
                setData(result);
            } else {
                console.error("Failed to fetch summary data");
            }
        } catch (error) {
            console.error("Error fetching summary data:", error);
        } finally {
            setLoading(false);
        }
    };

    const getPackageTypeColumns = (type: string) => {
        switch (type) {
            case "BIET_DUOC_GOC":
            case "VACCIN":
                return ["tenThuoc", "hoatChat", "hamLuong", "dangBaoChe", "duongDung"];
            case "GENERIC":
                return ["hoatChat", "hamLuong", "dangBaoChe", "duongDung"];
            case "DONG_Y":
                return ["tenThuoc", "thanhPhanThuoc", "dangBaoChe"];
            case "VI_THUOC":
            case "VI_THUOC_DANG_BAO_CHE":
                return ["tenViThuoc", "tenKhoaHoc", "boPhanDung"];
            case "DUOC_LIEU":
            case "DUOC_LIEU_BAN_THANH_PHAM":
                return ["tenDuocLieu", "tenKhoaHoc", "boPhanDung", "phuongPhapCheBien", "tieuChuanChatLuong"];
            default:
                return ["tenThuoc"];
        }
    };

    const renderColumnHeader = (column: string) => {
        const headers: Record<string, string> = {
            tenThuoc: "Tên thuốc",
            hoatChat: "Hoạt chất",
            hamLuong: "Hàm lượng",
            dangBaoChe: "Dạng bào chế",
            duongDung: "Đường dùng",
            thanhPhanThuoc: "Thành phần thuốc",
            tenViThuoc: "Tên vị thuốc",
            tenDuocLieu: "Tên dược liệu",
            tenKhoaHoc: "Tên khoa học",
            boPhanDung: "Bộ phận dùng",
            phuongPhapCheBien: "Phương pháp chế biến",
            tieuChuanChatLuong: "Tiêu chuẩn chất lượng",
        };
        return headers[column] || column;
    };

    const renderColumnValue = (item: DrugData, column: string) => {
        return (item as any)[column] || "—";
    };

    const handleExportExcel = () => {
        if (!data) return;

        const typeColumns = getPackageTypeColumns(data.package.type);

        // Prepare headers
        const headers = [
            "STT",
            "Mã thuốc",
            ...typeColumns.map(col => renderColumnHeader(col)),
            "Đơn vị tính",
            "Nhóm TCKT",
            "Số lượng đơn vị dự trù",
            ...data.units.map(unit => unit.name), // Unit names as column headers
        ];

        // Prepare data rows
        const rows = data.drugs.map((drug, index) => {
            const row: any[] = [
                index + 1,
                drug.maThuoc || "",
            ];

            // Add package-type-specific columns
            typeColumns.forEach(col => {
                row.push(renderColumnValue(drug, col));
            });

            // Calculate number of requesting units
            const requestingUnitsCount = data.units.filter(
                unit => drug.unitQuantities[unit.id] && drug.unitQuantities[unit.id] > 0
            ).length;

            row.push(
                drug.donViTinh || "",
                drug.nhomTCKT || "",
                requestingUnitsCount
            );

            // Add quantities for each unit
            data.units.forEach(unit => {
                row.push(drug.unitQuantities[unit.id] || 0);
            });

            return row;
        });

        // Create workbook
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);

        // Set column widths
        const colWidths = headers.map(() => ({ wch: 15 }));
        ws["!cols"] = colWidths;

        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, "Tổng hợp 2");

        // Generate filename
        const filename = `TongHop2_${data.package.code}_${new Date().toISOString().split("T")[0]}.xlsx`;

        // Download
        XLSX.writeFile(wb, filename);
    };

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    if (!data) {
        return <div className="p-8">Không tìm thấy dữ liệu</div>;
    }

    const typeColumns = getPackageTypeColumns(data.package.type);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/quan-tri/duyet-du-tru/${packageId}`)}
                >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Quay lại
                </Button>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">
                        Tổng hợp 2 - {data.package.code}
                    </h1>
                    <p className="text-muted-foreground">
                        {data.package.name} ({getPackageTypeLabel(data.package.type as any)})
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Số đơn vị đã duyệt: <strong>{data.totalApprovedUnits}</strong>
                    </p>
                </div>
            </div>

            {/* Pivot Table */}
            <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                        Bảng tổng hợp theo đơn vị ({data.drugs.length} thuốc)
                    </h2>
                    <Button
                        variant="default"
                        size="sm"
                        onClick={handleExportExcel}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        <Download className="h-4 w-4 mr-1" />
                        Xuất Excel
                    </Button>
                </div>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-16">STT</TableHead>
                                <TableHead>Mã thuốc</TableHead>
                                {typeColumns.map((col) => (
                                    <TableHead key={col}>{renderColumnHeader(col)}</TableHead>
                                ))}
                                <TableHead>Đơn vị tính</TableHead>
                                <TableHead>Nhóm TCKT</TableHead>
                                <TableHead className="text-center bg-yellow-50 font-semibold">Số lượng đơn vị dự trù</TableHead>
                                {data.units.map((unit) => (
                                    <TableHead
                                        key={unit.id}
                                        className="text-center bg-blue-50 font-semibold min-w-[120px]"
                                    >
                                        {unit.name}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.drugs.length > 0 ? (
                                data.drugs.map((drug, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="text-center">
                                            {index + 1}
                                        </TableCell>
                                        <TableCell className="font-mono text-sm">
                                            {drug.maThuoc || "—"}
                                        </TableCell>
                                        {typeColumns.map((col) => (
                                            <TableCell key={col}>
                                                {renderColumnValue(drug, col)}
                                            </TableCell>
                                        ))}
                                        <TableCell>{drug.donViTinh || "—"}</TableCell>
                                        <TableCell>{drug.nhomTCKT || "—"}</TableCell>
                                        <TableCell className="text-center bg-yellow-50 font-semibold">
                                            {
                                                data.units.filter(
                                                    u => drug.unitQuantities[u.id] && drug.unitQuantities[u.id] > 0
                                                ).length
                                            }
                                        </TableCell>
                                        {data.units.map((unit) => (
                                            <TableCell
                                                key={unit.id}
                                                className="text-center bg-blue-50 font-semibold"
                                            >
                                                {drug.unitQuantities[unit.id]?.toLocaleString() || "—"}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={6 + typeColumns.length + data.units.length}
                                        className="h-24 text-center"
                                    >
                                        Không có dữ liệu
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
