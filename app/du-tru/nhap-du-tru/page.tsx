"use client";

import { useState, useEffect } from "react";
import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Eye, Send, Printer, Download, Upload } from "lucide-react";
import { getPackageTypeLabel } from "@/lib/excel-generator";
import { formatCurrency, formatDate } from "@/lib/utils";

type ProcurementEntry = {
    id: string;
    packageId: string;
    productCount: number;
    totalValue: number;
    expirationDate?: string;
    reportSent: boolean;
    sentTime?: string;
    version: number;
    approvalStatus: string;
    approvalNotes?: string;
    package: {
        id: string;
        code: string;
        name: string;
        type: string;
    };
};

export default function EntriesPage() {
    const [entries, setEntries] = useState<ProcurementEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
    const [viewingEntry, setViewingEntry] = useState<ProcurementEntry | null>(null);
    const [submittingEntry, setSubmittingEntry] = useState<ProcurementEntry | null>(null);
    const [catalogItems, setCatalogItems] = useState<any[]>([]);
    const [loadingCatalog, setLoadingCatalog] = useState(false);
    const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [uploadingEntry, setUploadingEntry] = useState<ProcurementEntry | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const fetchEntries = async () => {
        try {
            const res = await fetch("/api/user/entries");
            if (res.ok) {
                const data = await res.json();
                setEntries(data);
            }
        } catch (error) {
            console.error("Error fetching entries:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEntries();
    }, []);

    const handleSubmit = async () => {
        if (!submittingEntry) return;

        try {
            const res = await fetch("/api/user/entries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "submit-report",
                    entryId: submittingEntry.id,
                }),
            });

            if (res.ok) {
                setSubmitDialogOpen(false);
                setSubmittingEntry(null);
                fetchEntries();
            } else {
                const error = await res.json();
                alert(error.error || "Có lỗi xảy ra");
            }
        } catch (error) {
            console.error("Error submitting entry:", error);
            alert("Có lỗi xảy ra");
        }
    };

    const getApprovalStatusLabel = (status: string) => {
        switch (status) {
            case "PENDING":
                return <span className="text-yellow-600 font-medium">Chờ duyệt</span>;
            case "APPROVED":
                return <span className="text-green-600 font-medium">Đã duyệt</span>;
            case "REJECTED":
                return <span className="text-red-600 font-medium">Từ chối</span>;
            default:
                return status;
        }
    };

    const handleViewDetails = async (entry: ProcurementEntry) => {
        setViewingEntry(entry);
        setViewDialogOpen(true);
        setLoadingCatalog(true);
        setCatalogItems([]);

        try {
            const res = await fetch("/api/user/entries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "get-catalog-items",
                    packageId: entry.packageId,
                    entryId: entry.id, // Pass entryId to get merged data
                }),
            });

            if (res.ok) {
                const items = await res.json();
                setCatalogItems(items);
            }
        } catch (error) {
            console.error("Error fetching catalog items:", error);
        } finally {
            setLoadingCatalog(false);
        }
    };

    // Get dynamic columns based on package type (INCLUDING quantity column)
    const getCatalogColumns = (type: string) => {
        const commonCols = [
            { key: "stt", header: "STT" },
            { key: "sttThongTu", header: "STT Thông tư" },
            { key: "maThuoc", header: "Mã thuốc" },
        ];

        let specificCols: { key: string; header: string }[] = [];

        switch (type) {
            case "BIET_DUOC_GOC":
                specificCols = [
                    { key: "tenThuoc", header: "Tên thuốc" },
                    { key: "hoatChat", header: "Hoạt chất" },
                    { key: "hamLuong", header: "Hàm lượng" },
                    { key: "dangBaoChe", header: "Dạng bào chế" },
                    { key: "duongDung", header: "Đường dùng" },
                ];
                break;
            case "GENERIC":
            case "VACCIN":
                specificCols = [
                    { key: "hoatChat", header: "Hoạt chất" },
                    { key: "hamLuong", header: "Hàm lượng" },
                    { key: "dangBaoChe", header: "Dạng bào chế" },
                    { key: "duongDung", header: "Đường dùng" },
                ];
                break;
            case "DONG_Y":
                specificCols = [
                    { key: "thanhPhanThuoc", header: "Thành phần thuốc" },
                    { key: "hamLuong", header: "Hàm lượng" },
                    { key: "dangBaoChe", header: "Dạng bào chế" },
                    { key: "duongDung", header: "Đường dùng" },
                ];
                break;
            case "VI_THUOC":
            case "VI_THUOC_DANG_BAO_CHE":
                specificCols = [
                    { key: "tenViThuoc", header: "Tên vị thuốc" },
                    { key: "tenKhoaHoc", header: "Tên khoa học" },
                    { key: "boPhanDung", header: "Bộ phận dùng" },
                    { key: "phuongPhapCheBien", header: "Phương pháp chế biến" },
                    { key: "tieuChuanChatLuong", header: "Tiêu chuẩn chất lượng" },
                ];
                break;
            case "DUOC_LIEU":
            case "DUOC_LIEU_BAN_THANH_PHAM":
                specificCols = [
                    { key: "tenDuocLieu", header: "Tên dược liệu" },
                    { key: "tenKhoaHoc", header: "Tên khoa học" },
                    { key: "boPhanDung", header: "Bộ phận dùng" },
                    { key: "phuongPhapCheBien", header: "Phương pháp chế biến" },
                    { key: "tieuChuanChatLuong", header: "Tiêu chuẩn chất lượng" },
                ];
                break;
        }

        const endCols = [
            { key: "donViTinh", header: "Đơn vị tính" },
            { key: "nhomTCKT", header: "Nhóm TCKT" },
            { key: "giaKeHoach", header: "Giá kế hoạch" },
            { key: "soLuongKeHoach", header: "Số lượng kế hoạch" }, // From catalog (preserved)
            // Entry columns
            { key: "soLuong", header: "Số lượng" }, // User-entered quantity
            { key: "giaDungNghi", header: "Đơn giá đề nghị" },
            { key: "soLuongDaSuDung", header: "Số lượng đã sử dụng" },
            { key: "giaiTrinhVuot", header: "Giải trình vượt" },
            { key: "ghiChuEntry", header: "Ghi chú" },
        ];

        return [...commonCols, ...specificCols, ...endCols];
    };

    const handleDownloadTemplate = async (entry: ProcurementEntry) => {
        try {
            const res = await fetch(`/api/user/entries/${entry.id}/download-entry-template`);

            if (!res.ok) {
                alert("Không thể tải file mẫu");
                return;
            }

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `DuTru_${entry.package.name}.xlsx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading template:", error);
            alert("Có lỗi xảy ra khi tải file");
        }
    };

    const handleUploadEntry = async () => {
        if (!uploadingEntry || !selectedFile) return;

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);

            const res = await fetch(
                `/api/user/entries/${uploadingEntry.id}/upload-entry`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (res.ok) {
                const data = await res.json();
                alert(data.message || "Nạp file thành công");
                setUploadDialogOpen(false);
                setUploadingEntry(null);
                setSelectedFile(null);
                fetchEntries(); // Refresh entries to see updated totals

                // Also refresh catalog if viewing
                if (viewingEntry && viewingEntry.id === uploadingEntry.id) {
                    await handleViewDetails(viewingEntry);
                }
            } else {
                const error = await res.json();
                if (error.details) {
                    alert(`Lỗi:\n${error.details.join('\n')}`);
                } else {
                    alert(error.error || "Có lỗi xảy ra");
                }
            }
        } catch (error) {
            console.error("Error uploading entry:", error);
            alert("Có lỗi xảy ra");
        } finally {
            setUploading(false);
        }
    };

    const columns: ColumnDef<ProcurementEntry>[] = [
        {
            accessorKey: "package.code",
            header: "Mã gói thầu",
        },
        {
            accessorKey: "package.name",
            header: "Tên gói thầu",
        },
        {
            accessorKey: "package.type",
            header: "Kiểu gói thầu",
            cell: ({ row }) => getPackageTypeLabel(row.original.package.type as any),
        },
        {
            accessorKey: "productCount",
            header: "SL sản phẩm",
            cell: ({ row }) => row.original.productCount || 0,
        },
        {
            accessorKey: "totalValue",
            header: "Tổng giá trị",
            cell: ({ row }) => formatCurrency(row.original.totalValue || 0),
        },
        {
            accessorKey: "expirationDate",
            header: "Hạn dự trù",
            cell: ({ row }) =>
                row.original.expirationDate
                    ? formatDate(new Date(row.original.expirationDate))
                    : "—",
        },
        {
            accessorKey: "reportSent",
            header: "Đã gửi BC",
            cell: ({ row }) => (
                <Checkbox checked={row.original.reportSent} disabled />
            ),
        },
        {
            accessorKey: "sentTime",
            header: "Thời điểm gửi",
            cell: ({ row }) =>
                row.original.sentTime
                    ? formatDate(new Date(row.original.sentTime))
                    : "—",
        },
        {
            accessorKey: "version",
            header: "Phiên bản",
        },
        {
            accessorKey: "approvalStatus",
            header: "Tình trạng",
            cell: ({ row }) => getApprovalStatusLabel(row.original.approvalStatus),
        },
        {
            accessorKey: "approvalNotes",
            header: "Ghi chú duyệt",
            cell: ({ row }) => row.original.approvalNotes || "—",
        },
        {
            id: "actions",
            header: "Chức năng",
            cell: ({ row }) => (
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(row.original)}
                    >
                        <Eye className="h-4 w-4 mr-1" />
                        Chi tiết
                    </Button>
                    {!row.original.reportSent && (
                        <Button
                            size="sm"
                            onClick={() => {
                                setSubmittingEntry(row.original);
                                setSubmitDialogOpen(true);
                            }}
                        >
                            <Send className="h-4 w-4 mr-1" />
                            Gửi BC
                        </Button>
                    )}
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => alert("Chức năng in báo cáo sẽ được phát triển sau")}
                    >
                        <Printer className="h-4 w-4 mr-1" />
                        In
                    </Button>
                </div>
            ),
        },
    ];

    const table = useReactTable({
        data: entries,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Nhập dự trù</h1>
                    <p className="text-muted-foreground">
                        Quản lý danh sách dự trù của đơn vị
                    </p>
                </div>
            </div>

            {entries.length === 0 ? (
                <div className="bg-white rounded-lg shadow p-12 text-center">
                    <p className="text-muted-foreground text-lg">
                        Chưa có dự trù nào. Hãy liên hệ quản trị viên để được phân công gói thầu.
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow overflow-x-auto">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id}>
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id}>
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length}
                                        className="h-24 text-center"
                                    >
                                        Không có dữ liệu
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* View Details Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="max-w-6xl max-h-[90vh]">
                    <DialogHeader>
                        <DialogTitle>Chi tiết danh mục thuốc</DialogTitle>
                        <DialogDescription>
                            Gói thầu: <strong>{viewingEntry?.package.name}</strong>
                            {" "} - {" "}
                            Kiểu: <strong>{viewingEntry ? getPackageTypeLabel(viewingEntry.package.type as any) : ""}</strong>
                            {" "} - {" "}
                            Tổng số mục: <strong>{catalogItems.length}</strong>
                        </DialogDescription>
                    </DialogHeader>

                    {/* Download/Upload buttons */}
                    <div className="flex gap-2 mb-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => viewingEntry && handleDownloadTemplate(viewingEntry)}
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Lấy file mẫu
                        </Button>
                        <Button
                            size="sm"
                            onClick={() => {
                                setUploadingEntry(viewingEntry);
                                setUploadDialogOpen(true);
                            }}
                        >
                            <Upload className="h-4 w-4 mr-2" />
                            Nạp file mẫu
                        </Button>
                    </div>

                    <div className="overflow-auto max-h-[60vh]">
                        {loadingCatalog ? (
                            <div className="text-center py-8">Đang tải...</div>
                        ) : catalogItems.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                Chưa có dữ liệu danh mục. Admin chưa nạp file cho gói thầu này.
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            {viewingEntry && getCatalogColumns(viewingEntry.package.type).map((col) => (
                                                <TableHead key={col.key} className="whitespace-nowrap">
                                                    {col.header}
                                                </TableHead>
                                            ))}
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {catalogItems.map((item, idx) => (
                                            <TableRow key={item.id || idx}>
                                                {viewingEntry && getCatalogColumns(viewingEntry.package.type).map((col) => (
                                                    <TableCell key={col.key} className="whitespace-nowrap">
                                                        {(col.key === "giaKeHoach" || col.key === "giaDungNghi") && item[col.key] !== null && item[col.key] !== undefined
                                                            ? new Intl.NumberFormat("vi-VN").format(item[col.key])
                                                            : item[col.key] || "—"}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button onClick={() => setViewDialogOpen(false)}>
                            Đóng
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Submit Report Dialog */}
            <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Xác nhận gửi báo cáo</DialogTitle>
                        <DialogDescription>
                            Bạn có chắc muốn gửi báo cáo dự trù cho gói thầu{" "}
                            <strong>{submittingEntry?.package.name}</strong>? Sau khi gửi,
                            báo cáo sẽ được chuyển đến quản trị viên để duyệt.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setSubmitDialogOpen(false)}
                        >
                            Hủy
                        </Button>
                        <Button onClick={handleSubmit}>Gửi báo cáo</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Upload Entry Dialog */}
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Nạp file dự trù</DialogTitle>
                        <DialogDescription>
                            Chọn file Excel đã điền dữ liệu dự trù cho gói thầu{" "}
                            <strong>{uploadingEntry?.package.name}</strong>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div>
                            <input
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                className="block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded file:border-0
                                    file:text-sm file:font-semibold
                                    file:bg-blue-50 file:text-blue-700
                                    hover:file:bg-blue-100"
                            />
                        </div>
                        {selectedFile && (
                            <p className="text-sm text-gray-600">
                                File đã chọn: <strong>{selectedFile.name}</strong>
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setUploadDialogOpen(false);
                                setSelectedFile(null);
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            onClick={handleUploadEntry}
                            disabled={!selectedFile || uploading}
                        >
                            {uploading ? "Đang nạp..." : "Nạp file"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
