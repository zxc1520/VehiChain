// app/layout.tsx
import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const font = Schibsted_Grotesk({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "VehiChain",
  description:
    "Riwayat mobil bekas yang bisa dibuktikan: servis, insiden, dan kepemilikan tercatat di blockchain.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body
        className={`${font.className} min-h-screen bg-[#0e1217] text-[#e6eaf0] antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}