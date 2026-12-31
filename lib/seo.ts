import { formatRupiah, toWaNumber } from "@/lib/format";
import type { StoreSettings } from "@/lib/settings";
import { PROVINCES } from "@/lib/shipping";

/** Kota/kabupaten dari alamat toko, mis. "Kota Jakarta Timur" → "Jakarta Timur" */
export function storeArea(address: string) {
  return address.match(/\b(?:Kota|Kabupaten|Kab\.)\s+([^,]+)/i)?.[1]?.trim() ?? "";
}

/** "Apotek Empat Saudara Farma" — hindari "Apotek Apotek ..." bila nama toko sudah diawali "Apotek" */
export function pharmacyName(storeName: string) {
  return /^apote?k\b/i.test(storeName) ? storeName : `Apotek ${storeName}`;
}

/**
 * Judul SEO fallback halaman produk saat metaTitle belum diisi admin. Pola:
 * "<nama> <bentuk sediaan> – Harga & Jual Online | <nama apotek>".
 *
 * Tanpa ini judulnya hanya nama produk ("Lyoven"), sehingga tidak cocok dengan
 * cara orang mencari di Google: "<obat> harga", "<obat> injeksi", dst. Bentuk
 * sediaan diambil dari data yang memang ada (dosageForm) — bukan mengarang — dan
 * hanya ditambahkan bila belum tersebut di nama, agar tidak jadi "Lyoven Injeksi
 * Injeksi". metaTitle buatan admin tetap menang di atas ini.
 */
export function productMetaTitle(
  p: { name: string; dosageForm?: string | null },
  { storeName, showPrices }: Pick<StoreSettings, "storeName" | "showPrices">,
) {
  const bentuk = p.dosageForm?.trim();
  const inti = bentuk && !p.name.toLowerCase().includes(bentuk.toLowerCase()) ? `${p.name} ${bentuk}` : p.name;
  return `${inti} – ${showPrices ? "Harga & " : ""}Jual Online | ${pharmacyName(storeName)}`;
}

/**
 * Deskripsi SEO fallback saat metaDescription dan shortDescription sama-sama
 * kosong. Mengangkat komposisi — yang sering dicari ("<obat> komposisi") — dan
 * harga langsung dari data produk, plus nama apotek dan kota. Semua nilainya
 * nyata (bukan klaim medis), jadi aman untuk situs apotek.
 */
export function productMetaDescription(
  p: { name: string; activeIngredient?: string | null; price: number },
  s: Pick<StoreSettings, "storeName" | "address" | "showPrices">,
) {
  const area = storeArea(s.address);
  const komposisi = p.activeIngredient?.trim();
  return (
    `Jual ${p.name} di ${pharmacyName(s.storeName)}${area ? ` ${area}` : ""}. ` +
    `${komposisi ? `Komposisi ${komposisi}. ` : ""}` +
    (s.showPrices ? `Harga ${formatRupiah(p.price)}. Pesan online atau via WhatsApp.` : "Pesan via WhatsApp.")
  );
}

/**
 * Judul SEO fallback halaman kategori saat kategori tidak punya judul khusus.
 * Tanpa ini judulnya hanya nama kategori ("Albumin"); pola ini menangkap pola
 * pencarian "jual <kategori>" dan menautkan nama apotek.
 */
export function categoryMetaTitle(name: string, storeName: string) {
  return `Jual ${name} Online | ${pharmacyName(storeName)}`;
}

/** Deskripsi SEO fallback halaman kategori saat category.description kosong. */
export function categoryMetaDescription(name: string, s: Pick<StoreSettings, "storeName" | "address" | "showPrices">) {
  const area = storeArea(s.address);
  return `Jual berbagai ${name} asli di ${pharmacyName(s.storeName)}${area ? ` ${area}` : ""}. ${s.showPrices ? "Harga bersaing, pesan online atau via WhatsApp." : "Pesan via WhatsApp."}`;
}

/**
 * Data terstruktur BreadcrumbList schema.org. Google memakainya untuk menampilkan
 * jejak navigasi (Beranda › Kategori › Produk) di hasil pencarian, bukan URL polos —
 * memperjelas konteks halaman dan menaikkan CTR. `items` urut dari akar ke halaman ini.
 */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}

const DAYS: Record<string, string> = {
  senin: "Monday",
  selasa: "Tuesday",
  rabu: "Wednesday",
  kamis: "Thursday",
  jumat: "Friday",
  "jum'at": "Friday",
  sabtu: "Saturday",
  minggu: "Sunday",
};
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "Senin – Sabtu 09.30 – 17.00 WIB" → jam buka schema.org; null bila formatnya tidak dikenali */
export function parseOpeningHours(hours: string) {
  const m = hours.match(
    /(senin|selasa|rabu|kamis|jum'?at|sabtu|minggu)\s*[–-]\s*(senin|selasa|rabu|kamis|jum'?at|sabtu|minggu)\s+(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/i,
  );
  if (!m) return null;
  const from = WEEK.indexOf(DAYS[m[1].toLowerCase()]);
  const to = WEEK.indexOf(DAYS[m[2].toLowerCase()]);
  if (from < 0 || to < from) return null;
  const time = (h: string, min: string) => `${h.padStart(2, "0")}:${min}`;
  return {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: WEEK.slice(from, to + 1),
    opens: time(m[3], m[4]),
    closes: time(m[5], m[6]),
  };
}

/** Link profil toko yang spesifik (bukan sekadar halaman depan marketplace) */
function profileLinks(s: StoreSettings) {
  return [s.tokopediaUrl, s.shopeeUrl, s.instagramUrl, s.facebookUrl, s.twitterUrl].filter((url) => {
    try {
      return new URL(url).pathname.replace(/\/+$/, "") !== "";
    } catch {
      return false;
    }
  });
}

/** Data terstruktur schema.org/Pharmacy agar Google mengenali toko (nama, alamat, telepon, jam buka) */
export function pharmacyJsonLd(s: StoreSettings, siteUrl: string) {
  const area = storeArea(s.address);
  const postalCode = s.address.match(/\b\d{5}\b/)?.[0];
  // "Daerah Khusus Ibukota Jakarta" pada alamat Google Maps = DKI Jakarta
  const region =
    PROVINCES.find((p) => s.address.toLowerCase().includes(p.toLowerCase())) ??
    (/jakarta/i.test(s.address) ? "DKI Jakarta" : undefined);
  const street = s.address.split(/,\s*(?:Kota|Kabupaten|Kab\.)\s/i)[0].trim();
  const openingHours = parseOpeningHours(s.hours);
  const sameAs = profileLinks(s);
  return {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    "@id": `${siteUrl}/#apotek`,
    name: pharmacyName(s.storeName),
    alternateName: s.storeName,
    url: siteUrl,
    logo: new URL(s.logoUrl, siteUrl).toString(),
    image: new URL(s.logoUrl, siteUrl).toString(),
    description: `${pharmacyName(s.storeName)}${area ? ` di ${area}` : ""}: ${s.tagline}.`,
    telephone: `+${toWaNumber(s.whatsapp)}`,
    ...(s.email && { email: s.email }),
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      ...(area && { addressLocality: area }),
      ...(region && { addressRegion: region }),
      ...(postalCode && { postalCode }),
      addressCountry: "ID",
    },
    ...(openingHours && { openingHoursSpecification: [openingHours] }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}
