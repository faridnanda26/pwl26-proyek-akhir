export function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(angka) || 0);
}

export function formatTanggal(nilai) {
    if (!nilai) return '-';
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(new Date(nilai));
}

export const LABEL_STATUS = {
    menunggu: 'Menunggu',
    disetujui: 'Disetujui',
    dipinjam: 'Dipinjam',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
};

export const DAFTAR_STATUS = ['menunggu', 'disetujui', 'dipinjam', 'selesai', 'dibatalkan'];
