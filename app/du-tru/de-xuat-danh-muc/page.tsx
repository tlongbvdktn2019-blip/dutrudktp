"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Campaign {
    id: string;
    name: string;
    year: number;
    isOpen: boolean;
}

interface Proposal {
    id: string;
    code: string;
    status: "DRAFT" | "SUBMITTED" | "APPROVED" | "REJECTED";
    createdAt: string;
    submittedAt?: string;
    campaign: Campaign;
    _count?: { items: number };
}

export default function DeXuatDanhMucPage() {
    const { toast } = useToast();
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateDialog, setShowCreateDialog] = useState(false);
    const [selectedCampaignId, setSelectedCampaignId] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [proposalsRes, campaignsRes] = await Promise.all([
                fetch("/api/user/catalog-proposals"),
                fetch("/api/user/proposal-campaigns"),
            ]);

            if (proposalsRes.ok) {
                const data = await proposalsRes.json();
                setProposals(data || []);
            }

            if (campaignsRes.ok) {
                const data = await campaignsRes.json();
                setCampaigns(data || []);
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Lỗi",
                description: "Không thể tải dữ liệu",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProposal = async () => {
        if (!selectedCampaignId) {
            toast({
                variant: "destructive",
                title: "Lỗi",
                description: "Vui lòng chọn đợt đề xuất",
            });
            return;
        }

        try {
            const res = await fetch("/api/user/catalog-proposals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ campaignId: selectedCampaignId }),
            });

            if (res.ok) {
                const newProposal = await res.json();
                toast({
                    title: "Thành công",
                    description: "Đã tạo phiếu đề xuất",
                });
                setShowCreateDialog(false);
                setSelectedCampaignId("");
                // Navigate to edit page
                window.location.href = `/du-tru/de-xuat-danh-muc/${newProposal.id}`;
            } else {
                const error = await res.json();
                throw new Error(error.error);
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Lỗi",
                description: error.message || "Không thể tạo phiếu đề xuất",
            });
        }
    };

    const getStatusBadge = (status: Proposal["status"]) => {
        const variants = {
            DRAFT: { variant: "secondary" as const, label: "Nháp" },
            SUBMITTED: { variant: "default" as const, label: "Đã gửi" },
            APPROVED: { variant: "default" as const, label: "Đã duyệt" },
            REJECTED: { variant: "destructive" as const, label: "Từ chối" },
        };
        const config = variants[status];
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Đề xuất danh mục thuốc</h1>
                <p className="text-muted-foreground">
                    Tạo và quản lý các phiếu đề xuất danh mục thuốc
                </p>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Danh sách đề xuất</CardTitle>
                            <CardDescription>
                                Các phiếu đề xuất danh mục của đơn vị
                            </CardDescription>
                        </div>
                        <Button
                            onClick={() => setShowCreateDialog(true)}
                            disabled={campaigns.length === 0}
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Tạo đề xuất
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {campaigns.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>Hiện tại không có đợt đề xuất nào đang mở</p>
                            <p className="text-sm mt-2">Vui lòng liên hệ admin để được hỗ trợ</p>
                        </div>
                    )}

                    {campaigns.length > 0 && (
                        <div className="border rounded-lg">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Mã phiếu</TableHead>
                                        <TableHead>Đợt đề xuất</TableHead>
                                        <TableHead>Số lượng thuốc</TableHead>
                                        <TableHead>Trạng thái</TableHead>
                                        <TableHead>Ngày tạo</TableHead>
                                        <TableHead>Ngày gửi</TableHead>
                                        <TableHead className="text-right">Thao tác</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center">
                                                Đang tải...
                                            </TableCell>
                                        </TableRow>
                                    ) : proposals.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center text-muted-foreground">
                                                Chưa có phiếu đề xuất nào
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        proposals.map((proposal) => (
                                            <TableRow key={proposal.id}>
                                                <TableCell className="font-medium">{proposal.code}</TableCell>
                                                <TableCell>{proposal.campaign.name}</TableCell>
                                                <TableCell>{proposal._count?.items || 0}</TableCell>
                                                <TableCell>{getStatusBadge(proposal.status)}</TableCell>
                                                <TableCell>
                                                    {new Date(proposal.createdAt).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    {proposal.submittedAt
                                                        ? new Date(proposal.submittedAt).toLocaleDateString()
                                                        : "-"}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Link href={`/du-tru/de-xuat-danh-muc/${proposal.id}`}>
                                                        <Button variant="ghost" size="sm">
                                                            <FileText className="h-4 w-4 mr-2" />
                                                            {proposal.status === "DRAFT" ? "Chỉnh sửa" : "Xem"}
                                                        </Button>
                                                    </Link>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tạo phiếu đề xuất mới</DialogTitle>
                        <DialogDescription>
                            Chọn đợt đề xuất để tạo phiếu
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Đợt đề xuất</label>
                            <Select value={selectedCampaignId} onValueChange={setSelectedCampaignId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Chọn đợt đề xuất" />
                                </SelectTrigger>
                                <SelectContent>
                                    {campaigns.map((campaign) => (
                                        <SelectItem key={campaign.id} value={campaign.id}>
                                            {campaign.name} ({campaign.year})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                            Hủy
                        </Button>
                        <Button onClick={handleCreateProposal}>
                            Tạo phiếu
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
