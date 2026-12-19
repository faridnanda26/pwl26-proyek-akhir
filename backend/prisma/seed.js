import bcrypt from 'bcrypt';
import { prisma } from '../src/lib/prisma.js';

const AKUN = [
    {
        nama: 'Admin CampGear',
        email: 'admin@campgear.id',
        password: 'admin12345',
        noHp: '081234567890',
        role: 'admin',
    },
    {
        nama: 'Budi Santoso',
        email: 'budi@campgear.id',
        password: 'penyewa12345',
        noHp: '082111222333',
        role: 'penyewa',
    },
    {
        nama: 'Siti Rahmawati',
        email: 'siti@campgear.id',
        password: 'penyewa12345',
        noHp: '085222333444',
        role: 'penyewa',
    },
];

async function main() {
    // Kosongkan tabel anak sebelum tabel induk agar seed aman dijalankan ulang
    await prisma.detailPenyewaan.deleteMany();
    await prisma.penyewaan.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.alat.deleteMany();
    await prisma.kategori.deleteMany();
    await prisma.user.deleteMany();

    // 1. Seed Pengguna
    const users = [];
    for (const akun of AKUN) {
        const passwordHash = await bcrypt.hash(akun.password, 10);
        const user = await prisma.user.create({
            data: {
                nama: akun.nama,
                email: akun.email,
                passwordHash,
                noHp: akun.noHp,
                role: akun.role,
            },
        });
        users.push(user);
    }

    const [, budi, siti] = users;

    // 2. Seed Kategori
    const kategoriData = [
        { nama: 'Tenda', deskripsi: 'Tenda dome & ultralight kapasitas 2 sampai 6 orang' },
        { nama: 'Tas & Carrier', deskripsi: 'Carrier gunung, daypack, dan rain cover' },
        { nama: 'Tidur & Matras', deskripsi: 'Sleeping bag polar, matras foil, dan hammock' },
        { nama: 'Alat Masak', deskripsi: 'Kompor portable, nesting set, dan teko gunung' },
        { nama: 'Penerangan & Navigasi', deskripsi: 'Headlamp LED, lampu tenda, dan trekking pole' },
    ];

    const kategoriMap = {};
    for (const item of kategoriData) {
        const created = await prisma.kategori.create({ data: item });
        kategoriMap[item.nama] = created.id;
    }

    // 3. Seed Alat (stokTersedia sudah memperhitungkan 1 penyewaan aktif di bawah)
    const alatList = [
        {
            kode: 'TND-001',
            nama: 'Tenda Dome Kapasitas 4 Orang (Double Layer)',
            deskripsi: 'Tenda tahan hujan 3000mm dengan frame fiberglass, cocok untuk pendakian Rinjani.',
            gambarUrl: 'https://images.unsplash.com/photo-1476041800959-2f6bb412c8ce?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 55000,
            stokTotal: 6,
            stokTersedia: 5, // 1 sedang dipinjam Budi
            kondisi: 'baik',
            kategoriId: kategoriMap['Tenda'],
        },
        {
            kode: 'TND-002',
            nama: 'Tenda Ultralight 2 Orang Alloy',
            deskripsi: 'Ringan (1.9 kg), frame aluminium alloy kokoh dan mudah dipasang.',
            gambarUrl: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 45000,
            stokTotal: 5,
            stokTersedia: 5,
            kondisi: 'baik',
            kategoriId: kategoriMap['Tenda'],
        },
        {
            kode: 'TND-003',
            nama: 'Flysheet Waterproof 3x4 Meter',
            deskripsi: 'Pelindung tambahan area masak atau bivak dengan 19 loop pengikat.',
            gambarUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 15000,
            stokTotal: 8,
            stokTersedia: 8,
            kondisi: 'baik',
            kategoriId: kategoriMap['Tenda'],
        },
        {
            kode: 'CRR-001',
            nama: 'Carrier Gunung 60L + Rain Cover',
            deskripsi: 'Backsystem jaring berventilasi, dilengkapi rain cover dan slot water bladder.',
            gambarUrl: 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 35000,
            stokTotal: 7,
            stokTersedia: 6, // 1 sedang dipinjam Budi
            kondisi: 'baik',
            kategoriId: kategoriMap['Tas & Carrier'],
        },
        {
            kode: 'CRR-002',
            nama: 'Daypack Summit 25L',
            deskripsi: 'Tas ringan untuk summit attack atau tektok harian.',
            gambarUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 20000,
            stokTotal: 6,
            stokTersedia: 6,
            kondisi: 'baik',
            kategoriId: kategoriMap['Tas & Carrier'],
        },
        {
            kode: 'SLB-001',
            nama: 'Sleeping Bag Polar Bulu Hangat',
            deskripsi: 'Nyaman hingga suhu 5°C, model mumi dengan kantong kompresi.',
            gambarUrl: 'https://images.unsplash.com/photo-1496545672447-f699b503d270?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 20000,
            stokTotal: 12,
            stokTersedia: 10, // 2 sedang dipinjam Budi
            kondisi: 'baik',
            kategoriId: kategoriMap['Tidur & Matras'],
        },
        {
            kode: 'SLB-002',
            nama: 'Matras Spons Gulung Anti Lembab',
            deskripsi: 'Tebal 4mm, ringan dan tidak menyerap air.',
            gambarUrl: 'https://images.unsplash.com/photo-1573146500785-c84e60e35184?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 10000,
            stokTotal: 15,
            stokTersedia: 15,
            kondisi: 'baik',
            kategoriId: kategoriMap['Tidur & Matras'],
        },
        {
            kode: 'SLB-003',
            nama: 'Hammock Parachute Single + Webbing',
            deskripsi: 'Kapasitas beban hingga 150 kg, sudah termasuk 2 tali webbing.',
            gambarUrl: 'https://images.unsplash.com/photo-1505602905825-fc5da2df670f?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 15000,
            stokTotal: 4,
            stokTersedia: 4,
            kondisi: 'perawatan',
            kategoriId: kategoriMap['Tidur & Matras'],
        },
        {
            kode: 'MSK-001',
            nama: 'Kompor Portable Mini Windproof',
            deskripsi: 'Dilengkapi pelindung angin lipat dan pemantik otomatis.',
            gambarUrl: 'https://images.unsplash.com/photo-1522041350204-22285237eeca?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 15000,
            stokTotal: 10,
            stokTersedia: 10,
            kondisi: 'baik',
            kategoriId: kategoriMap['Alat Masak'],
        },
        {
            kode: 'MSK-002',
            nama: 'Nesting Cooking Set DS-300 (3-4 Orang)',
            deskripsi: 'Terdiri dari panci, wajan teflon, teko 0.8L, mangkuk dan sendok lipat.',
            gambarUrl: 'https://images.unsplash.com/photo-1697658874660-412e01992bad?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 20000,
            stokTotal: 8,
            stokTersedia: 8,
            kondisi: 'baik',
            kategoriId: kategoriMap['Alat Masak'],
        },
        {
            kode: 'PNR-001',
            nama: 'Headlamp LED Rechargeable 500 Lumens',
            deskripsi: 'Tahan cipratan air IPX4, 3 mode cahaya + baterai tahan 8 jam.',
            gambarUrl: 'https://images.unsplash.com/photo-1570113253585-80a05bc75fb6?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 12000,
            stokTotal: 10,
            stokTersedia: 10,
            kondisi: 'baik',
            kategoriId: kategoriMap['Penerangan & Navigasi'],
        },
        {
            kode: 'PNR-002',
            nama: 'Trekking Pole Aluminium Antishock (Sepasang)',
            deskripsi: 'Panjang adjustable 65-135 cm dengan grip busa EVA nyaman.',
            gambarUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=800&q=80',
            hargaPerHari: 18000,
            stokTotal: 6,
            stokTersedia: 6,
            kondisi: 'baik',
            kategoriId: kategoriMap['Penerangan & Navigasi'],
        },
    ];

    const alatMap = {};
    for (const item of alatList) {
        const created = await prisma.alat.create({ data: item });
        alatMap[item.kode] = created;
    }

    // 4. Seed Contoh Penyewaan (relasi Many-to-Many via detail_penyewaan)
    // Penyewaan 1: Budi sedang meminjam (3 hari) -> TND-001 (1), CRR-001 (1), SLB-001 (2)
    await prisma.penyewaan.create({
        data: {
            kodeBooking: 'CG-20261216-A1B2',
            userId: budi.id,
            tanggalMulai: new Date('2026-12-16T00:00:00.000Z'),
            tanggalSelesai: new Date('2026-12-19T00:00:00.000Z'),
            lamaHari: 3,
            totalHarga: (55000 * 1 + 35000 * 1 + 20000 * 2) * 3,
            status: 'dipinjam',
            catatan: 'Untuk pendakian jalur Sembalun, ambil pagi jam 08.00.',
            detailPenyewaan: {
                create: [
                    {
                        alatId: alatMap['TND-001'].id,
                        jumlah: 1,
                        hargaSatuan: 55000,
                        subtotal: 55000 * 1 * 3,
                    },
                    {
                        alatId: alatMap['CRR-001'].id,
                        jumlah: 1,
                        hargaSatuan: 35000,
                        subtotal: 35000 * 1 * 3,
                    },
                    {
                        alatId: alatMap['SLB-001'].id,
                        jumlah: 2,
                        hargaSatuan: 20000,
                        subtotal: 20000 * 2 * 3,
                    },
                ],
            },
        },
    });

    // Penyewaan 2: Siti sudah selesai (2 hari) -> TND-002 (1), MSK-001 (1), MSK-002 (1)
    await prisma.penyewaan.create({
        data: {
            kodeBooking: 'CG-20261210-C3D4',
            userId: siti.id,
            tanggalMulai: new Date('2026-12-10T00:00:00.000Z'),
            tanggalSelesai: new Date('2026-12-12T00:00:00.000Z'),
            lamaHari: 2,
            totalHarga: (45000 + 15000 + 20000) * 2,
            status: 'selesai',
            catatan: 'Camping ceria Bukit Pergasingan.',
            detailPenyewaan: {
                create: [
                    {
                        alatId: alatMap['TND-002'].id,
                        jumlah: 1,
                        hargaSatuan: 45000,
                        subtotal: 45000 * 1 * 2,
                    },
                    {
                        alatId: alatMap['MSK-001'].id,
                        jumlah: 1,
                        hargaSatuan: 15000,
                        subtotal: 15000 * 1 * 2,
                    },
                    {
                        alatId: alatMap['MSK-002'].id,
                        jumlah: 1,
                        hargaSatuan: 20000,
                        subtotal: 20000 * 1 * 2,
                    },
                ],
            },
        },
    });

    console.log('Seed CampGear selesai: 3 akun, 5 kategori, 12 alat, 2 penyewaan.');
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
