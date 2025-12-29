"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, FileText } from "lucide-react";
import { getPackageTypeLabel } from "@/lib/excel-generator";

type ApprovalPackage = {
    id: string;
    code: string;
    name: string;
    type: string;
    active: boolean;
    draftUnitsCount: number;
    submittedUnitsCount: number;
    totalUnitsCount: number;
};

export default function ApprovalPage() {
    const router = useRouter();
    const [packages, setPackages] = useState<ApprovalPackage[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPackages();
    }, []);

    const fetchPackages = async () => {
        try {
            const res = await fetch("/api/admin/approval-packages");
            if (res.ok) {
                const data = await res.json();
                setPackages(data);
            } else {
                console.error("Failed to fetch packages");
            }
        } catch (error) {
            console.error("Error fetching packages:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (packageId: string) => {
        router.push(`/quan-tri/duyet-du-tru/${packageId}`);
    };

    if (loading) {
        return <div className="p-8">Đang tải...</div>;
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Duyệt dự trù</h1>
                <p className="text-muted-foreground">
                    Xem và duyệt các báo cáo dự trù từ các đơn vị
                </p>
            </div>

            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Mã gói thầu</TableHead>
                            <TableHead>Tên gói thầu</TableHead>
                            <TableHead>Kiểu gói thầu</TableHead>
                            <TableHead className="text-center">
                                Số lượng đơn vị dự trù
                            </TableHead>
                            <TableHead className="text-center">
                                Số lượng đơn vị đã nộp
                            </TableHead>
                            <TableHead className="text-center">Chức năng</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {packages.length > 0 ? (
                            packages.map((pkg) => (
                                <TableRow
                                    key={pkg.id}
                                    className="cursor-pointer hover:bg-gray-50"
                                    onClick={() => handleViewDetails(pkg.id)}
                                >
                                    <TableCell className="font-medium">
                                        {pkg.code}
                                    </TableCell>
                                    <TableCell>{pkg.name}</TableCell>
                                    <TableCell>
                                        {getPackageTypeLabel(pkg.type as any)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                                            {pkg.draftUnitsCount}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                            {pkg.submittedUnitsCount}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex gap-1 justify-center">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleViewDetails(pkg.id);
                                                }}
                                            >
                                                <Eye className="h-4 w-4 mr-1" />
                                                Xem chi tiết
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(`/quan-tri/duyet-du-tru/${pkg.id}/summary-1`);
                                                }}
                                            >
                                                <FileText className="h-4 w-4 mr-1" />
                                                Tổng hợp 1
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(`/quan-tri/duyet-du-tru/${pkg.id}/summary-2`);
                                                }}
                                            >
                                                <FileText className="h-4 w-4 mr-1" />
                                                Tổng hợp 2
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={6}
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
    );
}
