"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReferenceCatalogItem {
    id: string;
    hoatChat: string;
    hamLuong?: string;
    dangBaoChe?: string;
    duongDung?: string;
    donViTinh?: string;
    nhomTCKT?: string;
    status: "ACTIVE" | "INACTIVE";
}

interface Campaign {
    id: string;
    name: string;
    year: number;
    description?: string;
    startDate: string;
    endDate: string;
    isOpen: boolean;
    _count?: { proposals: number };
}

export default function DanhMucDungChungPage() {
    const { toast } = useToast();
    const [catalog, setCatalog] = useState<ReferenceCatalogItem[]>([]);
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Dialog states
    const [showCatalogDialog, setShowCatalogDialog] = useState(false);
    const [showCampaignDialog, setShowCampaignDialog] = useState(false);
    const [editingItem, setEditingItem] = useState<ReferenceCatalogItem | null>(null);
    const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);

    // Form states
    const [catalogForm, setCatalogForm] = useState({
        hoatChat: "",
        hamLuong: "",
        dangBaoChe: "",
        duongDung: "",
        donViTinh: "",
        nhomTCKT: "",
    });

    const [campaignForm, setCampaignForm] = useState({
        name: "",
        year: new Date().getFullYear(),
        description: "",
        startDate: "",
        endDate: "",
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [catalogRes, campaignsRes] = await Promise.all([
                fetch("/api/admin/reference-catalog"),
                fetch("/api/admin/proposal-campaigns"),
            ]);

            if (catalogRes.ok) {
                const data = await catalogRes.json();
                setCatalog(data.items || []);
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

    const handleSaveCatalogItem = async () => {
        try {
            const url = editingItem
                ? `/api/admin/reference-catalog/${editingItem.id}`
                : "/api/admin/reference-catalog";

            const res = await fetch(url, {
                method: editingItem ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(catalogForm),
            });

            if (res.ok) {
                toast({
                    title: "Thành công",
                    description: editingItem ? "Đã cập nhật danh mục" : "Đã thêm danh mục",
                });
                setShowCatalogDialog(false);
                fetchData();
                resetCatalogForm();
            } else {
                throw new Error();
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Lỗi",
                description: "Không thể lưu danh mục",
            });
        }
    };

    const handleSaveCampaign = async () => {
        try {
            const url = editingCampaign
                ? `/api/admin/proposal-campaigns/${editingCampaign.id}`
                : "/api/admin/proposal-campaigns";

            const res = await fetch(url, {
                method: editingCampaign ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(campaignForm),
            });

            if (res.ok) {
                toast({
                    title: "Thành công",
                    description: editingCampaign ? "Đã cập nhật đợt đề xuất" : "Đã tạo đợt đề xuất",
                });
                setShowCampaignDialog(false);
                fetchData();
                resetCampaignForm();
            } else {
                throw new Error();
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Lỗi",
                description: "Không thể lưu đợt đề xuất",
            });
        }
    };

    const handleToggleCampaign = async (campaign: Campaign) => {
        try {
            const res = await fetch(`/api/admin/proposal-campaigns/${campaign.id}/toggle`, {
                method: "PUT",
            });

            if (res.ok) {
                toast({
                    title: "Thành công",
                    description: campaign.isOpen ? "Đã đóng đợt đề xuất" : "Đã mở đợt đề xuất",
                });
                fetchData();
            } else {
                throw new Error();
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Lỗi",
                description: "Không thể thay đổi trạng thái",
            });
        }
    };

    const resetCatalogForm = () => {
        setCatalogForm({
            hoatChat: "",
            hamLuong: "",
            dangBaoChe: "",
            duongDung: "",
            donViTinh: "",
            nhomTCKT: "",
        });
        setEditingItem(null);
    };

    const resetCampaignForm = () => {
        setCampaignForm({
            name: "",
            year: new Date().getFullYear(),
            description: "",
            startDate: "",
            endDate: "",
        });
        setEditingCampaign(null);
    };

    const filteredCatalog = catalog.filter(item =>
        item.hoatChat.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.hamLuong?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Danh mục dùng chung</h1>
                <p className="text-muted-foreground">
                    Quản lý danh mục thuốc tham khảo và đợt đề xuất
                </p>
            </div>

            <Tabs defaultValue="catalog" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="catalog">Danh mục thuốc</TabsTrigger>
                    <TabsTrigger value="campaigns">Đợt đề xuất</TabsTrigger>
                </TabsList>

                <TabsContent value="catalog" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle>Danh mục thuốc tham khảo</CardTitle>
                                    <CardDescription>
                                        Quản lý danh mục thuốc chuẩn cho hệ thống
                                    </CardDescription>
                                </div>
                                <Button
                                    onClick={() => {
                                        resetCatalogForm();
                                        setShowCatalogDialog(true);
                                    }}
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Thêm thuốc
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-4">
                                <div className="relative">
                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Tìm kiếm theo hoạt chất, hàm lượng..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-8"
                                    />
                                </div>
                            </div>

                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Hoạt chất</TableHead>
                                            <TableHead>Hàm lượng</TableHead>
                                            <TableHead>Dạng bào chế</TableHead>
                                            <TableHead>Đường dùng</TableHead>
                                            <TableHead>Đơn vị</TableHead>
                                            <TableHead>Nhóm TCKT</TableHead>
                                            <TableHead>Trạng thái</TableHead>
                                            <TableHead className="text-right">Thao tác</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {loading ? (
                                            <TableRow>
                                                <TableCell colSpan={8} className="text-center">
                                                    Đang tải...
                                                </TableCell>
                                            </TableRow>
                                        ) : filteredCatalog.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={8} className="text-center">
                                                    Không có dữ liệu
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredCatalog.map((item) => (
                                                <TableRow key={item.id}>
                                                    <TableCell className="font-medium">{item.hoatChat}</TableCell>
                                                    <TableCell>{item.hamLuong}</TableCell>
                                                    <TableCell>{item.dangBaoChe}</TableCell>
                                                    <TableCell>{item.duongDung}</TableCell>
                                                    <TableCell>{item.donViTinh}</TableCell>
                                                    <TableCell>{item.nhomTCKT}</TableCell>
                                                    <TableCell>
                                                        <Badge variant={item.status === "ACTIVE" ? "default" : "secondary"}>
                                                            {item.status === "ACTIVE" ? "Hoạt động" : "Ngưng sử dụng"}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => {
                                                                setEditingItem(item);
                                                                setCatalogForm(item);
                                                                setShowCatalogDialog(true);
                                                            }}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="campaigns" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle>Đợt đề xuất</CardTitle>
                                    <CardDescription>
                                        Quản lý các đợt đề xuất danh mục thuốc
                                    </CardDescription>
                                </div>
                                <Button
                                    onClick={() => {
                                        resetCampaignForm();
                                        setShowCampaignDialog(true);
                                    }}
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tạo đợt đề xuất
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {loading ? (
                                    <p className="text-center text-muted-foreground">Đang tải...</p>
                                ) : campaigns.length === 0 ? (
                                    <p className="text-center text-muted-foreground">Chưa có đợt đề xuất nào</p>
                                ) : (
                                    campaigns.map((campaign) => (
                                        <Card key={campaign.id}>
                                            <CardHeader>
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <CardTitle className="text-xl">{campaign.name}</CardTitle>
                                                        <CardDescription className="mt-2">
                                                            {campaign.description}
                                                        </CardDescription>
                                                        <div className="mt-2 text-sm text-muted-foreground">
                                                            Năm: {campaign.year} |
                                                            Thời gian: {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                                                        </div>
                                                        {campaign._count && (
                                                            <div className="mt-1 text-sm">
                                                                Số đề xuất: {campaign._count.proposals}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-2 items-center">
                                                        <Badge variant={campaign.isOpen ? "default" : "secondary"}>
                                                            {campaign.isOpen ? "Đang mở" : "Đã đóng"}
                                                        </Badge>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleToggleCampaign(campaign)}
                                                        >
                                                            {campaign.isOpen ? "Đóng" : "Mở"}
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                        </Card>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Catalog Dialog */}
            <Dialog open={showCatalogDialog} onOpenChange={setShowCatalogDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingItem ? "Chỉnh sửa thuốc" : "Thêm thuốc mới"}
                        </DialogTitle>
                        <DialogDescription>
                            Nhập thông tin thuốc vào danh mục tham khảo
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="hoatChat">Hoạt chất *</Label>
                                <Input
                                    id="hoatChat"
                                    value={catalogForm.hoatChat}
                                    onChange={(e) => setCatalogForm({ ...catalogForm, hoatChat: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="hamLuong">Hàm lượng</Label>
                                <Input
                                    id="hamLuong"
                                    value={catalogForm.hamLuong}
                                    onChange={(e) => setCatalogForm({ ...catalogForm, hamLuong: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="dangBaoChe">Dạng bào chế</Label>
                                <Input
                                    id="dangBaoChe"
                                    value={catalogForm.dangBaoChe}
                                    onChange={(e) => setCatalogForm({ ...catalogForm, dangBaoChe: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="duongDung">Đường dùng</Label>
                                <Input
                                    id="duongDung"
                                    value={catalogForm.duongDung}
                                    onChange={(e) => setCatalogForm({ ...catalogForm, duongDung: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="donViTinh">Đơn vị tính</Label>
                                <Input
                                    id="donViTinh"
                                    value={catalogForm.donViTinh}
                                    onChange={(e) => setCatalogForm({ ...catalogForm, donViTinh: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="nhomTCKT">Nhóm TCKT</Label>
                                <Input
                                    id="nhomTCKT"
                                    value={catalogForm.nhomTCKT}
                                    onChange={(e) => setCatalogForm({ ...catalogForm, nhomTCKT: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCatalogDialog(false)}>
                            Hủy
                        </Button>
                        <Button onClick={handleSaveCatalogItem}>
                            Lưu
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Campaign Dialog */}
            <Dialog open={showCampaignDialog} onOpenChange={setShowCampaignDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editingCampaign ? "Chỉnh sửa đợt đề xuất" : "Tạo đợt đề xuất mới"}
                        </DialogTitle>
                        <DialogDescription>
                            Thiết lập thông tin cho đợt đề xuất danh mục
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Tên đợt đề xuất *</Label>
                            <Input
                                id="name"
                                value={campaignForm.name}
                                onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                                placeholder="VD: Đề xuất danh mục thuốc năm 2026"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="year">Năm *</Label>
                            <Input
                                id="year"
                                type="number"
                                value={campaignForm.year}
                                onChange={(e) => setCampaignForm({ ...campaignForm, year: parseInt(e.target.value) })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Mô tả</Label>
                            <Input
                                id="description"
                                value={campaignForm.description}
                                onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="startDate">Ngày bắt đầu *</Label>
                                <Input
                                    id="startDate"
                                    type="date"
                                    value={campaignForm.startDate}
                                    onChange={(e) => setCampaignForm({ ...campaignForm, startDate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="endDate">Ngày kết thúc *</Label>
                                <Input
                                    id="endDate"
                                    type="date"
                                    value={campaignForm.endDate}
                                    onChange={(e) => setCampaignForm({ ...campaignForm, endDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowCampaignDialog(false)}>
                            Hủy
                        </Button>
                        <Button onClick={handleSaveCampaign}>
                            Lưu
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
