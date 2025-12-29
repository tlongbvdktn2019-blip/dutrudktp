-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "PackageType" AS ENUM ('BIET_DUOC_GOC', 'GENERIC', 'DONG_Y', 'VI_THUOC', 'DUOC_LIEU', 'VI_THUOC_DANG_BAO_CHE', 'DUOC_LIEU_BAN_THANH_PHAM', 'VACCIN');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "unitId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "units" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "type" TEXT,
    "contactPerson" TEXT,
    "contactPhone" TEXT,
    "contactEmail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "procurement_packages" (
    "id" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "PackageType" NOT NULL,
    "procurementTime" TEXT,
    "startDate" TIMESTAMP(3),
    "showPlanPrice" BOOLEAN NOT NULL DEFAULT true,
    "enterSuggestedPrice" BOOLEAN NOT NULL DEFAULT false,
    "submissionDeadline" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "procurement_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drug_catalog_items" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "stt" INTEGER,
    "sttThongTu" TEXT,
    "maThuoc" TEXT,
    "donViTinh" TEXT,
    "nhomTCKT" TEXT,
    "giaKeHoach" DOUBLE PRECISION,
    "soLuong" INTEGER,
    "tenThuoc" TEXT,
    "hoatChat" TEXT,
    "hamLuong" TEXT,
    "dangBaoChe" TEXT,
    "duongDung" TEXT,
    "thanhPhanThuoc" TEXT,
    "tenViThuoc" TEXT,
    "tenDuocLieu" TEXT,
    "tenKhoaHoc" TEXT,
    "boPhanDung" TEXT,
    "phuongPhapCheBien" TEXT,
    "tieuChuanChatLuong" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "drug_catalog_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "procurement_entries" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "unitId" TEXT NOT NULL,
    "productCount" INTEGER NOT NULL DEFAULT 0,
    "totalValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "expirationDate" TIMESTAMP(3),
    "reportSent" BOOLEAN NOT NULL DEFAULT false,
    "sentTime" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "approvalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "procurement_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entry_items" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "catalogItemId" TEXT,
    "soLuong" INTEGER,
    "giaDungNghi" DOUBLE PRECISION,
    "ghiChu" TEXT,
    "maThuoc" TEXT,
    "tenThuoc" TEXT,
    "hoatChat" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "entry_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "units_code_key" ON "units"("code");

-- CreateIndex
CREATE UNIQUE INDEX "procurement_packages_code_key" ON "procurement_packages"("code");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drug_catalog_items" ADD CONSTRAINT "drug_catalog_items_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "procurement_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurement_entries" ADD CONSTRAINT "procurement_entries_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "procurement_packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "procurement_entries" ADD CONSTRAINT "procurement_entries_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_items" ADD CONSTRAINT "entry_items_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "procurement_entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
