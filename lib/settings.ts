import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
// Isinya contoh. Saat deploy, file ini diganti dengan data toko asli dari Secret STORE_DEFAULTS.
import store from "@/lib/store-defaults.json";

export type BankAccount = { bank: string; number: string; holder: string };
export type Highlight = { title: string; text: string };

export type StoreSettings = {
  storeName: string;
  tagline: string;
  logoUrl: string;
  whatsapp: string;
  /** Nama CS pemegang nomor WhatsApp */
  csName: string;
  email: string;
  address: string;
  hours: string;
  mapEmbedUrl: string;
  banks: BankAccount[];
  tokopediaUrl: string;
  shopeeUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  licenseInfo: string;
  features: Highlight[];
  services: Highlight[];
  aboutContent: string;
  flatShippingCost: number;
  freeShippingMin: number;
  codEnabled: boolean;
  /** false = harga disembunyikan dari pengunjung; pemesanan hanya lewat WhatsApp */
  showPrices: boolean;
  paymentDueHours: number;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Empat Saudara Farma",
  tagline: "Apotek Online",
  logoUrl: "/images/site/logo.png",
  whatsapp: store.whatsapp,
  csName: store.csName,
  email: "",
  address: store.address,
  hours: "Senin – Sabtu 09.30 – 17.00 WIB (Minggu tutup)",
  mapEmbedUrl: "",
  // Ubah rekening lewat Admin → Pengaturan Toko
  banks: store.banks,
  tokopediaUrl: "https://www.tokopedia.com/",
  shopeeUrl: "https://shopee.co.id/",
  instagramUrl: "",
  facebookUrl: "",
  twitterUrl: "",
  licenseInfo: "No. Izin Apotek: - · SIPA Apoteker: -",
  features: [
    { title: "Gratis Ongkir dan COD (Bayar Di Tempat)", text: "Transaksi Via Marketplace" },
  ],
  services: [
    { title: "Customer Service", text: `CS. ${store.csName} ${store.whatsapp}` },
    { title: "Produk Berkualitas", text: "Jaminan kualitas produk terbaik untuk Anda" },
    { title: "Pengiriman Cepat", text: "Kurir terbaik untuk pengiriman cepat" },
  ],
  aboutContent:
    "Empat Saudara Farma adalah apotek online yang menjamin kualitas produk dan pelayanan pengiriman yang cepat.\n\nKami menyediakan alat cek gula darah, cairan infus, injeksi, inhaler, insulin, nebulizer, perawatan luka, multivitamin, pampers dewasa, obat generik, salep, hingga sirup.",
  flatShippingCost: 15000,
  freeShippingMin: 0,
  codEnabled: true,
  showPrices: false,
  paymentDueHours: 24,
};

const SETTINGS_KEY = "store";

export const getSettings = cache(async (): Promise<StoreSettings> => {
  const row = await db.setting.findUnique({ where: { key: SETTINGS_KEY } });
  return { ...DEFAULT_SETTINGS, ...((row?.value as Partial<StoreSettings>) ?? {}) };
});

export async function saveSettings(patch: Partial<StoreSettings>) {
  const current = await getSettings();
  const value = { ...current, ...patch };
  await db.setting.upsert({
    where: { key: SETTINGS_KEY },
    create: { key: SETTINGS_KEY, value },
    update: { value },
  });
}
