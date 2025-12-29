import * as XLSX from 'xlsx';
import type { PackageType } from '@prisma/client';

// Template structures for different package types
const templateStructures = {
    BIET_DUOC_GOC: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên thuốc', 'Hoạt chất',
        'Hàm lượng', 'Dạng bào chế', 'Đường dùng', 'Đơn vị tính',
        'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    GENERIC: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Hoạt chất', 'Hàm lượng',
        'Dạng bào chế', 'Đường dùng', 'Đơn vị tính', 'Nhóm TCKT',
        'Giá kế hoạch', 'Số lượng'
    ],
    DONG_Y: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Thành phần thuốc', 'Hàm lượng',
        'Dạng bào chế', 'Đường dùng', 'Đơn vị tính', 'Nhóm TCKT',
        'Giá kế hoạch', 'Số lượng'
    ],
    VI_THUOC: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên vị thuốc', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    DUOC_LIEU: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên dược liệu', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    VI_THUOC_DANG_BAO_CHE: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên vị thuốc', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    DUOC_LIEU_BAN_THANH_PHAM: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Tên dược liệu', 'Tên khoa học',
        'Bộ phận dùng', 'Phương pháp chế biến', 'Tiêu chuẩn chất lượng',
        'Đơn vị tính', 'Nhóm TCKT', 'Giá kế hoạch', 'Số lượng'
    ],
    VACCIN: [
        'STT', 'STT Thông tư', 'Mã thuốc', 'Hoạt chất', 'Hàm lượng',
        'Dạng bào chế', 'Đường dùng', 'Đơn vị tính', 'Nhóm TCKT',
        'Giá kế hoạch', 'Số lượng'
    ],
};

export function generateExcelTemplate(
    packageType: PackageType,
    packageName: string
): Buffer {
    const headers = templateStructures[packageType];

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Create worksheet with headers
    const ws = XLSX.utils.aoa_to_sheet([headers]);

    // Set column widths
    const colWidths = headers.map(() => ({ wch: 15 }));
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Danh mục thuốc');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return buffer;
}

export function getPackageTypeLabel(type: PackageType): string {
    const labels: Record<PackageType, string> = {
        BIET_DUOC_GOC: 'Biệt dược gốc',
        GENERIC: 'Generic',
        DONG_Y: 'Đông y',
        VI_THUOC: 'Vị thuốc',
        DUOC_LIEU: 'Dược liệu',
        VI_THUOC_DANG_BAO_CHE: 'Vị thuốc kèm dạng bào chế',
        DUOC_LIEU_BAN_THANH_PHAM: 'Dược liệu bán thành phẩm',
        VACCIN: 'Vaccin',
    };
    return labels[type];
}

export const packageTypeOptions = [
    { value: 'BIET_DUOC_GOC', label: 'Biệt dược gốc' },
    { value: 'GENERIC', label: 'Generic' },
    { value: 'DONG_Y', label: 'Đông y' },
    { value: 'VI_THUOC', label: 'Vị thuốc' },
    { value: 'DUOC_LIEU', label: 'Dược liệu' },
    { value: 'VI_THUOC_DANG_BAO_CHE', label: 'Vị thuốc kèm dạng bào chế' },
    { value: 'DUOC_LIEU_BAN_THANH_PHAM', label: 'Dược liệu bán thành phẩm' },
    { value: 'VACCIN', label: 'Vaccin' },
];
