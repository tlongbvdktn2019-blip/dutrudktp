import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
        where: { username: 'admin' },
        update: {},
        create: {
            username: 'admin',
            password: hashedPassword,
            role: 'ADMIN',
        },
    });

    console.log('✅ Created admin user:', admin);

    // Create sample unit
    const unit = await prisma.unit.upsert({
        where: { code: 'DV001' },
        update: {},
        create: {
            code: 'DV001',
            name: 'Khoa Nội',
            phone: '0123456789',
            address: '123 Đường ABC, TP.HCM',
            type: 'Khoa khám bệnh',
            contactPerson: 'Nguyễn Văn A',
            contactPhone: '0987654321',
            contactEmail: 'nva@hospital.com',
        },
    });

    console.log('✅ Created sample unit:', unit);

    // Create user for the unit
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await prisma.user.upsert({
        where: { username: 'user01' },
        update: {},
        create: {
            username: 'user01',
            password: userPassword,
            role: 'USER',
            unitId: unit.id,
        },
    });

    console.log('✅ Created sample user:', user);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
