import Link from "next/link";
import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const WalletIcon = () => (
  <Icon>
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </Icon>
);

const ShieldIcon = () => (
  <Icon>
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);

const WrenchIcon = () => (
  <Icon>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </Icon>
);

const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
);

const STEPS = [
  {
    icon: <WalletIcon />,
    title: "Mitra mendaftar",
    body: (
      <>
        Bengkel, asuransi, atau notaris menghubungkan wallet, memilih role, dan
        mengunggah dokumen legalitas. Hash dokumen dicatat di blockchain.{" "}
        <Link
          href="/daftar"
          className="text-[#f5a524] underline underline-offset-4"
        >
          Daftar sekarang
        </Link>
      </>
    ),
  },
  {
    icon: <ShieldIcon />,
    title: "Admin memverifikasi",
    body: "Admin mencocokkan dokumen yang diterima dengan hash di blockchain, memeriksa keasliannya, lalu menyetujui atau menolak pengajuan.",
  },
  {
    icon: <WrenchIcon />,
    title: "Mitra mencatat",
    body: "Notaris mendaftarkan kendaraan, bengkel mencatat servis dan kilometer, asuransi mencatat insiden. Setiap catatan menyimpan alamat penerbitnya.",
  },
  {
    icon: <SearchIcon />,
    title: "Pembeli memeriksa",
    body: "Siapa pun bisa membaca ringkasan riwayat dari nomor rangka: pemilik saat ini, kilometer terakhir, jumlah servis, insiden, dan pergantian pemilik.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="cara-kerja"
      className="scroll-mt-20 border-t border-[#262d36] bg-[#11161c]"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Cara kerja
          </h2>
          <p className="text-lg text-[#8b95a3]">
            Dari mitra yang terverifikasi sampai pembeli yang ingin memastikan
            riwayat mobilnya.
          </p>
        </div>

        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-t border-[#3a4450] pt-6">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-lg border border-[#262d36] bg-[#151a21] text-[#f5a524]">
                  {step.icon}
                </span>
                <span className="text-2xl font-semibold tabular-nums text-[#3a4450]">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-[#8b95a3]">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}