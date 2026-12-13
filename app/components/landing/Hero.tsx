import Link from "next/link";

// Data contoh untuk ilustrasi, bukan data dari blockchain.
const ODOMETER = "042300".split("");

const ENTRIES = [
  {
    title: "Balik nama ke pemilik kedua",
    role: "Notaris",
    issuer: "0x91c4…2fe0",
    date: "12 Mar 2025",
  },
  {
    title: "Klaim tabrak belakang",
    role: "Asuransi",
    issuer: "0x5d07…b3a9",
    date: "2 Nov 2024",
  },
  {
    title: "Servis berkala 40.000 km",
    role: "Bengkel",
    issuer: "0x4b2e…a7c1",
    date: "18 Agu 2024",
  },
];

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:pb-28 lg:pt-24">
      <div className="space-y-7">
        <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
          Purchase a pre-owned car with a certified history.
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-[#8b95a3]">
          VehiChain mencatat servis, insiden, dan perpindahan pemilik di
          blockchain. Hanya bengkel, asuransi, dan notaris yang sudah
          diverifikasi yang boleh menulis, dan setiap catatan membawa alamat
          penerbitnya.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/register"
            className="rounded-lg bg-[#f5a524] px-6 py-3 font-semibold text-[#1a1203] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a524]"
          >
            Register as a Partner
          </Link>
          <Link
            href="/#cara-kerja"
            className="rounded-lg border border-[#3a4450] px-6 py-3 font-semibold transition hover:border-[#f5a524] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a524]"
          >
            See How it Works
          </Link>
        </div>
      </div>

      {/* Contoh tampilan riwayat kendaraan */}
      <div className="rounded-2xl border border-[#262d36] bg-[#151a21] p-6 sm:p-8">
        <div className="flex flex-col items-center gap-2">
          <div
            className="flex items-center gap-1"
            role="img"
            aria-label="Kilometer terakhir 42.300"
          >
            {ODOMETER.map((digit, i) => (
              <span
                key={i}
                className="grid h-14 w-10 place-items-center rounded-md bg-black text-3xl font-semibold tabular-nums text-[#f3efe6] shadow-[inset_0_-10px_14px_-8px_rgba(255,255,255,0.12)]"
              >
                {digit}
              </span>
            ))}
            <span className="ml-2 text-[#8b95a3]">km</span>
          </div>
          <p className="font-mono text-xs text-[#8b95a3]">
            vinHash 0x7f3a…e91c
          </p>
        </div>

        <ol className="relative mt-8 space-y-6 border-l border-[#262d36] pl-6">
          {ENTRIES.map((e) => (
            <li key={e.title} className="relative">
              <span
                className="absolute -left-[29px] top-1.5 size-2.5 rounded-full bg-[#f5a524]"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-medium">{e.title}</p>
                <p className="text-sm tabular-nums text-[#8b95a3]">{e.date}</p>
              </div>
              <p className="mt-0.5 text-sm text-[#8b95a3]">
                Dicatat oleh {e.role}{" "}
                <span className="font-mono text-xs">{e.issuer}</span>
              </p>
            </li>
          ))}
        </ol>

        <p className="mt-8 text-xs text-[#8b95a3]">
          Contoh tampilan. Data di atas hanya ilustrasi.
        </p>
      </div>
    </section>
  );
}