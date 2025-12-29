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
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle, XCircle, Eye, Download } from "lucide-react";
import { formatDate } from "@/lib/utils";

type EntryItem = {
    id: string;
    soLuong: number | null;
    giaDungNghi: number | null;
};

type Entry = {
    id: string;
    packageId: string;
    unitId: string;
    productCount: number;
    totalValue: number;
    reportSent: boolean;
    sentTime: string | null;
    version: number;
    approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
    approvalNotes: string | null;
    updatedAt: string;
    unit: {
        id: string;
        code: string;
        name: string;
        phone: string | null;
        contactPerson: string | null;
    };
    entryItems: EntryItem[];
};

type PackageDetails = {
    id: string;
    code: string;
    name: string;
    type: string;
};

type Stats = {
    totalUnits: number;
    draftUnits: number;
    submittedUnits: number;
    notStartedUnits: number;
};

export default function PackageApprovalDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const router = useRouter();
    const [packageDetails, setPackageDetails] = useState<PackageDetails | null>(null);
    const [entries, setEntries] = useState<Entry[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [packageId, setPackageId] = useState<string>("");

    // Approval dialog state
    const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null);
    const [approvalAction, setApprovalAction] = useState<"APPROVED" | "REJECTED" | null>(null);
    const [approvalNotes, setApprovalNotes] = useState("");
    const [processing, setProcessing] = useState(false);
    const [exportingExcel, setExportingExcel] = useState(false);

    useEffect(() => {
        params.then((resolvedParams) => {
            setPackageId(resolvedParams.id);
            fetchPackageDetails(resolvedParams.id);
        });
    }, []);

    const fetchPackageDetails = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/approval-packages/${id}`);
            if (res.ok) {
                const data = await res.json();
                setPackageDetails(data.package);
                setEntries(data.entries);
                setStats(data.stats);
            } else {
                console.error("Failed to fetch package details");
            }
        } catch (error) {
            console.error("Error fetching package details:", error);
        } finally {
            setLoading(false);
        }
    };

    const getApprovalStatusBadge = (status: string) => {
        switch (status) {
            case "APPROVED":
                return (
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Đã duyệt
                    </Badge>
                );
            case "REJECTED":
                return (
                    <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                        <XCircle className="h-3 w-3 mr-1" />
                        Từ chối
                    </Badge>
                );
            default:
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                        Chờ duyệt
                    </Badge>
                );
        }
    };

    const handleApprovalClick = (entry: Entry, action: "APPROVED" | "REJECTED") => {
        setSelectedEntry(entry);
        setApprovalAction(action);
        setApprovalNotes(entry.approvalNotes || "");
        setApprovalDialogOpen(true);
    };

    const handleApprovalSubmit = async () => {
        if (!selectedEntry || !approvalAction) return;

        setProcessing(true);
        try {
            const res = await fetch(`/api/admin/approval-packages/${packageId}/approve`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    entryId: selectedEntry.id,
                    approvalStatus: approvalAction,
                    approvalNotes: approvalNotes,
                }),
            });

            if (res.ok) {
                setApprovalDialogOpen(false);
                setSelectedEntry(null);
                setApprovalAction(null);
                setApprovalNotes("");
                // Refresh data
                await fetchPackageDetails(packageId);
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error submitting approval:", error);
            alert("Có lỗi xảy ra");
        } finally {
            setProcessing(false);
        }
    };

    const handleExportExcel = async () => {
        if (!packageDetails) return;

        setExportingExcel(true);
        try {
            // Fetch both summary data
            const [summary1Res, summary2Res] = await Promise.all([
                fetch(`/api/admin/approval-packages/${packageId}/summary-1`),
                fetch(`/api/admin/approval-packages/${packageId}/summary-2`)
            ]);

            if (!summary1Res.ok || !summary2Res.ok) {
                alert("Không thể tải dữ liệu tổng hợp");
                return;
            }

            const summary1Data = await summary1Res.json();
            const summary2Data = await summary2Res.json();

            // Create workbook
            const wb = XLSX.utils.book_new();

            // === SHEET 1: Summary 1 ===
            const typeColumns1 = getPackageTypeColumns(packageDetails.type);
            const headers1 = [
                "STT",
                "Mã thuốc",
                ...typeColumns1.map(col => renderColumnHeader(col)),
                "Đơn vị tính",
                "Nhóm TCKT",
            ];

            if (summary1Data.package.showPlanPrice) {
                headers1.push("Giá kế hoạch", "SL kế hoạch");
            }

            headers1.push(
                "SL dự trù",
                "SL đã dùng",
                "Giá dự nghị",
                "Thành tiền theo đơn giá kế hoạch",
                "Giải trình vượt",
                "Ghi chú",
                "Đơn vị dự trù",
                "Mã đơn vị"
            );

            const rows1 = summary1Data.items.map((item: any, index: number) => {
                const row: any[] = [
                    index + 1,
                    item.maThuoc || "",
                ];

                typeColumns1.forEach(col => {
                    row.push(item[col] || "");
                });

                row.push(
                    item.donViTinh || "",
                    item.nhomTCKT || ""
                );

                if (summary1Data.package.showPlanPrice) {
                    row.push(
                        item.giaKeHoach || "",
                        item.soLuongKeHoach || ""
                    );
                }

                row.push(
                    item.soLuong || "",
                    item.soLuongDaSuDung || "",
                    item.giaDungNghi || "",
                    item.giaKeHoach && item.soLuong ? item.giaKeHoach * item.soLuong : "",
                    item.giaiTrinhVuot || "",
                    item.ghiChu || "",
                    item.unitName,
                    item.unitCode
                );

                return row;
            });

            const ws1 = XLSX.utils.aoa_to_sheet([headers1, ...rows1]);
            ws1["!cols"] = headers1.map(() => ({ wch: 15 }));
            XLSX.utils.book_append_sheet(wb, ws1, "Tổng hợp 1");

            // === SHEET 2: Summary 2 ===
            const typeColumns2 = getPackageTypeColumns(packageDetails.type);
            const headers2 = [
                "STT",
                "Mã thuốc",
                ...typeColumns2.map(col => renderColumnHeader(col)),
                "Đơn vị tính",
                "Nhóm TCKT",
                "Số lượng đơn vị dự trù",
                ...summary2Data.units.map((unit: any) => unit.name),
            ];

            const rows2 = summary2Data.drugs.map((drug: any, index: number) => {
                const row: any[] = [
                    index + 1,
                    drug.maThuoc || "",
                ];

                typeColumns2.forEach(col => {
                    row.push(drug[col] || "");
                });

                const requestingUnitsCount = summary2Data.units.filter(
                    (unit: any) => drug.unitQuantities[unit.id] && drug.unitQuantities[unit.id] > 0
                ).length;

                row.push(
                    drug.donViTinh || "",
                    drug.nhomTCKT || "",
                    requestingUnitsCount
                );

                summary2Data.units.forEach((unit: any) => {
                    row.push(drug.unitQuantities[unit.id] || 0);
                });

                return row;
            });

            const ws2 = XLSX.utils.aoa_to_sheet([headers2, ...rows2]);
            ws2["!cols"] = headers2.map(() => ({ wch: 15 }));
            XLSX.utils.book_append_sheet(wb, ws2, "Tổng hợp 2");

            // Download
            const filename = `TongHop_${packageDetails.code}_${new Date().toISOString().split("T")[0]}.xlsx`;
            XLSX.writeFile(wb, filename);
        } catch (error) {
            console.error("Error exporting Excel:", error);
            alert("Có lỗi xảy ra khi xuất Excel");
        } finally {
            setExportingExcel(false);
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

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    if (!packageDetails) {
        return <div className="p-8">Không tìm thấy gói thầu</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push("/quan-tri/duyet-du-tru")}
                >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Quay lại
                </Button>
                <div className="flex-1">
                    <h1 className="text-3xl font-bold">
                        Chi tiết dự trù - {packageDetails.code}
                    </h1>
                    <p className="text-muted-foreground">
                        {packageDetails.name}
                    </p>
                </div>
                <Button
                    variant="default"
                    size="sm"
                    onClick={handleExportExcel}
                    disabled={exportingExcel}
                    className="bg-green-600 hover:bg-green-700"
                >
                    <Download className="h-4 w-4 mr-1" />
                    {exportingExcel ? "Đang xuất..." : "Xuất Excel"}
                </Button>
            </div>

            {/* Statistics Summary */}
            {stats && (
                <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-gray-500">
                            Tổng số đơn vị
                        </h3>
                        <p className="text-2xl font-bold mt-1">{stats.totalUnits}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-green-700">
                            Đã nộp
                        </h3>
                        <p className="text-2xl font-bold text-green-900 mt-1">
                            {stats.submittedUnits}
                        </p>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-yellow-700">
                            Đang dự trù
                        </h3>
                        <p className="text-2xl font-bold text-yellow-900 mt-1">
                            {stats.draftUnits}
                        </p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg shadow">
                        <h3 className="text-sm font-medium text-gray-700">
                            Chưa bắt đầu
                        </h3>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                            {stats.notStartedUnits}
                        </p>
                    </div>
                </div>
            )}

            {/* Units Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Mã đơn vị</TableHead>
                            <TableHead>Tên đơn vị</TableHead>
                            <TableHead>Thời điểm gửi</TableHead>
                            <TableHead className="text-center">Mã phiên bản</TableHead>
                            <TableHead className="text-center">Số khoản dự trù</TableHead>
                            <TableHead className="text-center">Số khoản duyệt</TableHead>
                            <TableHead className="text-center">Kết quả duyệt</TableHead>
                            <TableHead>Thời điểm duyệt</TableHead>
                            <TableHead>Ghi chú</TableHead>
                            <TableHead className="text-center">Chức năng</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {entries.length > 0 ? (
                            entries.map((entry) => {
                                // Calculate approved items count
                                const approvedItemsCount = entry.approvalStatus === "APPROVED"
                                    ? entry.entryItems.length
                                    : 0;

                                return (
                                    <TableRow key={entry.id}>
                                        <TableCell className="font-medium">
                                            {entry.unit.code}
                                        </TableCell>
                                        <TableCell>{entry.unit.name}</TableCell>
                                        <TableCell>
                                            {entry.sentTime
                                                ? formatDate(new Date(entry.sentTime))
                                                : "—"}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <span className="font-mono text-sm">
                                                v{entry.version}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {entry.entryItems.length}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {approvedItemsCount}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {getApprovalStatusBadge(entry.approvalStatus)}
                                        </TableCell>
                                        <TableCell>
                                            {entry.approvalStatus !== "PENDING" && entry.updatedAt
                                                ? formatDate(new Date(entry.updatedAt))
                                                : "—"}
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate">
                                            {entry.approvalNotes || "—"}
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <div className="flex gap-1 justify-center">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        router.push(`/quan-tri/duyet-du-tru/${packageId}/entries/${entry.id}`);
                                                    }}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                {entry.reportSent && (
                                                    <>
                                                        {/* Show approve button if not currently approved */}
                                                        {entry.approvalStatus !== "APPROVED" && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-green-600 hover:text-green-700"
                                                                onClick={() => handleApprovalClick(entry, "APPROVED")}
                                                            >
                                                                <CheckCircle className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        {/* Show reject button if not currently rejected */}
                                                        {entry.approvalStatus !== "REJECTED" && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="text-red-600 hover:text-red-700"
                                                                onClick={() => handleApprovalClick(entry, "REJECTED")}
                                                            >
                                                                <XCircle className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={10}
                                    className="h-24 text-center"
                                >
                                    Không có dữ liệu
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Approval Dialog */}
            <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {approvalAction === "APPROVED" ? "Duyệt" : "Từ chối"} dự trù
                        </DialogTitle>
                        <DialogDescription>
                            Đơn vị: <strong>{selectedEntry?.unit.name}</strong>
                            <br />
                            Phiên bản: <strong>v{selectedEntry?.version}</strong>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="notes">Ghi chú</Label>
                            <Textarea
                                id="notes"
                                value={approvalNotes}
                                onChange={(e) => setApprovalNotes(e.target.value)}
                                placeholder="Nhập ghi chú (nếu có)..."
                                rows={4}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setApprovalDialogOpen(false)}
                            disabled={processing}
                        >
                            Hủy
                        </Button>
                        <Button
                            onClick={handleApprovalSubmit}
                            disabled={processing}
                            className={
                                approvalAction === "APPROVED"
                                    ? "bg-green-600 hover:bg-green-700"
                                    : "bg-red-600 hover:bg-red-700"
                            }
                        >
                            {processing ? "Đang xử lý..." : "Xác nhận"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

