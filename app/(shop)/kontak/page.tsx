import { redirect } from "next/navigation";

// Formulir kontak & peta ada di halaman About Us (seperti situs referensi)
export default function ContactPage() {
  redirect("/tentang#kontak");
}
