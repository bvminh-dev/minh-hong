import { Baloo_2 } from "next/font/google";
import Link from "next/link";
import SoundToggle from "@/components/SoundToggle";
import "./globals.css";

const font = Baloo_2({ subsets: ["latin", "vietnamese"], weight: ["400", "600", "800"] });

export const metadata = {
  title: "Mèo rước Dê · Đám cưới Minh & Hồng",
  description: "Cuộn tranh đám cưới của Minh và Hồng: chụp ảnh, gửi lời chúc, treo điều ước và gieo quẻ.",
};

export const viewport = { themeColor: "#b8322a" };

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={font.className}>
        <nav>
          <Link href="/">📜 Cuộn tranh</Link>
          <Link href="/photobooth">📷 Photobooth</Link>
          <Link href="/album">🖼️ Album</Link>
          <SoundToggle />
        </nav>
        {children}
      </body>
    </html>
  );
}
