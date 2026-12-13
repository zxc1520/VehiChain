// components/RoleRequestForm.tsx
"use client";

import { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import type { BaseError } from "viem";
import {
  useAccount,
  useReadContract,
  useSimulateContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { sepolia } from "wagmi/chains";
import { hashFile } from "@/app/lib/hashFile";
import {
  ISSUER_ROLE_LABELS,
  REQUESTABLE_ROLES,
  VEHICLE_ABI,
  VEHICLE_ADDRESS,
} from "@/app/lib/vehicle";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPT = ".pdf,.png,.jpg,.jpeg";

type PickedDoc = { name: string; size: number; hash: `0x${string}` };

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function RoleRequestForm() {
  const { address: account, isConnected, chainId } = useAccount();
  const { switchChain } = useSwitchChain();

  const [role, setRole] = useState<number>(1); // default: Bengkel
  const [doc, setDoc] = useState<PickedDoc | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [hashing, setHashing] = useState(false);
  const [copied, setCopied] = useState(false);

  const wrongNetwork = isConnected && chainId !== sepolia.id;
  const ready = isConnected && !wrongNetwork && !!account;

  // BACA: role aktif wallet ini (mapping getter butuh argumen alamat)
  const {
    data: activeRole,
    isLoading: loadingRole,
    isError: roleReadError,
    refetch: refetchRole,
  } = useReadContract({
    address: VEHICLE_ADDRESS,
    abi: VEHICLE_ABI,
    functionName: "authorizedIssuers",
    args: account ? [account] : undefined,
    chainId: sepolia.id,
    query: { enabled: ready },
  });

  // BACA: status pengajuan wallet ini -> [role, status, docHash, requestedAt, decidedAt]
  const {
    data: request,
    isLoading: loadingRequest,
    isError: requestReadError,
    refetch: refetchRequest,
  } = useReadContract({
    address: VEHICLE_ADDRESS,
    abi: VEHICLE_ABI,
    functionName: "roleRequests",
    args: account ? [account] : undefined,
    chainId: sepolia.id,
    query: { enabled: ready },
  });

  // TULIS: requestRole(role, docHash), lalu TUNGGU konfirmasi blok
  const {
    data: txHash,
    writeContract,
    isPending: signing,
    error,
  } = useWriteContract();
  const { isLoading: confirming, isSuccess: confirmed } =
    useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (confirmed) {
      refetchRole();
      refetchRequest();
    }
  }, [confirmed, refetchRole, refetchRequest]);

  // Status dari kontrak: 0 None, 1 Pending, 2 Approved, 3 Rejected
  const reqRole = request?.[0];
  const reqStatus = request?.[1];
  const reqDocHash = request?.[2];
  const reqAt = request?.[3];

  const hasRole = activeRole !== undefined && activeRole !== 0;
  const isPendingRequest = reqStatus === 1;
  const wasRejected = reqStatus === 3;
  const loading = ready && (loadingRole || loadingRequest);
  // Kalau kontrak tidak menjawab pembacaan status, jangan tampilkan form:
  // biasanya alamat kontrak salah atau yang terpasang masih versi lama.
  const readFailed = ready && !loading && (roleReadError || requestReadError);
  const busy = signing || confirming;
  const canRequest =
    ready && !loading && !readFailed && !hasRole && !isPendingRequest;

  // SIMULASI sebelum kirim: revert dari kontrak (mis. "Address already has a
  // role") tertangkap SEBELUM wallet dibuka, jadi tidak ada gas terbuang.
  const { error: simError, isFetching: simulating } = useSimulateContract({
    address: VEHICLE_ADDRESS,
    abi: VEHICLE_ABI,
    functionName: "requestRole",
    args: doc ? [role, doc.hash] : undefined,
    account,
    chainId: sepolia.id,
    query: { enabled: canRequest && !!doc && !confirmed },
  });
  const simMessage = simError
    ? ((simError as BaseError).shortMessage ?? simError.message)
    : null;

  const blocker = hashing
    ? "Menghitung hash dokumen…"
    : !doc
      ? "Pilih dokumen legalitas terlebih dahulu."
      : simulating
        ? "Memeriksa transaksi…"
        : null;
  const canSubmit = !blocker && !simMessage && !busy && !confirmed;

  const steps = [
    { label: "Hubungkan wallet", done: ready },
    { label: "Pilih role dan dokumen", done: ready && !!doc },
    { label: "Kirim pengajuan", done: confirmed || isPendingRequest },
  ];
  const activeStep = steps.findIndex((s) => !s.done);

  async function onPickFile(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    setDoc(null);

    if (file.size > MAX_FILE_BYTES) {
      setFileError("Ukuran file melebihi 10 MB. Pilih file yang lebih kecil.");
      return;
    }
    setHashing(true);
    try {
      const hash = await hashFile(file);
      setDoc({ name: file.name, size: file.size, hash });
    } catch {
      setFileError("File tidak bisa dibaca. Coba pilih ulang filenya.");
    } finally {
      setHashing(false);
    }
  }

  function submit() {
    if (!doc) return;
    writeContract({
      address: VEHICLE_ADDRESS,
      abi: VEHICLE_ABI,
      functionName: "requestRole",
      args: [role, doc.hash], // (uint8 enum, bytes32 docHash)
      chainId: sepolia.id,
    });
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard bisa diblokir browser; abaikan */
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Daftar sebagai mitra
        </h1>
        <p className="leading-relaxed text-[#8b95a3]">
          Ajukan role dari wallet kamu. Dokumen tidak diunggah ke server mana
          pun: file dibaca di browser untuk menghasilkan hash, dan hash itu yang
          dicatat di blockchain. Kirim file aslinya ke admin supaya bisa
          dicocokkan.
        </p>
      </div>

      {/* Tahapan */}
      <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {steps.map((s, i) => (
          <li
            key={s.label}
            className={`flex items-center gap-2 ${
              s.done
                ? "text-[#3dd68c]"
                : i === activeStep
                  ? "text-[#e6eaf0]"
                  : "text-[#8b95a3]"
            }`}
          >
            <span
              className={`grid size-6 place-items-center rounded-full border text-xs font-semibold ${
                s.done
                  ? "border-[#3dd68c] bg-[#3dd68c]/10"
                  : i === activeStep
                    ? "border-[#f5a524] text-[#f5a524]"
                    : "border-[#3a4450]"
              }`}
            >
              {s.done ? "✓" : i + 1}
            </span>
            {s.label}
          </li>
        ))}
      </ol>

      {!VEHICLE_ADDRESS && (
        <p className="rounded-lg border border-[#f5a524]/40 bg-[#f5a524]/10 px-4 py-3 text-sm text-[#f5a524]">
          Alamat kontrak belum diisi. Tambahkan NEXT_PUBLIC_VEHICLE_ADDRESS di
          .env.local, lalu restart npm run dev.
        </p>
      )}

      {/* 1) Belum connect */}
      {!isConnected && (
        <section className="space-y-4 rounded-xl border border-[#262d36] bg-[#151a21] p-6 text-center">
          <p className="text-[#8b95a3]">
            Hubungkan wallet untuk mengajukan role. Alamat wallet kamu otomatis
            menjadi alamat mitra.
          </p>
          <div className="flex justify-center">
            <ConnectButton showBalance={false} />
          </div>
        </section>
      )}

      {/* 2) Salah jaringan */}
      {wrongNetwork && (
        <button
          onClick={() => switchChain({ chainId: sepolia.id })}
          className="w-full rounded-lg bg-[#f5a524] py-3 font-semibold text-[#1a1203] hover:brightness-110"
        >
          Pindah ke Sepolia
        </button>
      )}

      {/* 3) Membaca status dari kontrak */}
      {loading && (
        <p className="text-[#8b95a3]" aria-live="polite">
          Memeriksa status wallet…
        </p>
      )}

      {/* 3b) Kontrak tidak menjawab */}
      {readFailed && (
        <section className="space-y-2 rounded-xl border border-[#ff6b6b]/40 bg-[#ff6b6b]/10 p-6">
          <h2 className="text-lg font-semibold text-[#ff6b6b]">
            Kontrak tidak menjawab
          </h2>
          <p className="text-sm leading-relaxed">
            Status wallet tidak bisa dibaca dari kontrak di alamat{" "}
            <span className="break-all font-mono text-xs">
              {VEHICLE_ADDRESS}
            </span>
            . Penyebab yang paling sering: NEXT_PUBLIC_VEHICLE_ADDRESS masih
            alamat kontrak lama (sebelum fungsi requestRole ada), alamat
            salah, atau RPC sedang bermasalah. Periksa .env.local, restart
            npm run dev, lalu muat ulang halaman.
          </p>
        </section>
      )}

      {/* 4a) Sudah punya role */}
      {ready && !loading && hasRole && (
        <section className="space-y-2 rounded-xl border border-[#3dd68c]/30 bg-[#3dd68c]/10 p-6">
          <h2 className="text-lg font-semibold text-[#3dd68c]">
            Wallet ini sudah terdaftar
          </h2>
          <p>
            Role aktif:{" "}
            <span className="font-semibold">
              {ISSUER_ROLE_LABELS[activeRole] ?? "-"}
            </span>
            . Kamu tidak perlu mengajukan lagi.
          </p>
        </section>
      )}

      {/* 4b) Pengajuan menunggu persetujuan */}
      {ready && !loading && !hasRole && isPendingRequest && (
        <section className="space-y-4 rounded-xl border border-[#f5a524]/40 bg-[#f5a524]/10 p-6">
          <h2 className="text-lg font-semibold text-[#f5a524]">
            Pengajuan menunggu persetujuan admin
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-[#8b95a3]">Role yang diajukan</dt>
              <dd className="font-medium">
                {reqRole !== undefined
                  ? (ISSUER_ROLE_LABELS[reqRole] ?? "-")
                  : "-"}
              </dd>
            </div>
            {reqAt !== undefined && (
              <div>
                <dt className="text-[#8b95a3]">Diajukan pada</dt>
                <dd className="font-medium">
                  {new Date(Number(reqAt) * 1000).toLocaleString("id-ID", {
                    dateStyle: "long",
                    timeStyle: "short",
                  })}
                </dd>
              </div>
            )}
            {reqDocHash && (
              <div>
                <dt className="text-[#8b95a3]">Hash dokumen</dt>
                <dd className="mt-1 break-all font-mono text-xs">
                  {reqDocHash}
                </dd>
                <button
                  onClick={() => copy(reqDocHash)}
                  className="mt-2 text-[#f5a524] underline underline-offset-4"
                >
                  {copied ? "Tersalin" : "Salin hash"}
                </button>
              </div>
            )}
          </dl>
          <p className="text-sm leading-relaxed">
            Langkah berikutnya: kirim <strong>file asli yang sama persis</strong>{" "}
            ke admin VehiChain. Admin akan menghitung hash file itu dan
            mencocokkannya dengan hash di atas sebelum menyetujui.
          </p>
          {txHash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-sm text-[#f5a524] underline underline-offset-4"
            >
              Lihat transaksi di Etherscan
            </a>
          )}
        </section>
      )}

      {/* 4c) Form pengajuan (belum punya role dan tidak sedang pending) */}
      {canRequest && (
        <section className="space-y-7 rounded-xl border border-[#262d36] bg-[#151a21] p-5 sm:p-6">
          {wasRejected && (
            <p className="rounded-lg border border-[#f5a524]/40 bg-[#f5a524]/10 px-4 py-3 text-sm text-[#f5a524]">
              Pengajuan sebelumnya ditolak. Kamu boleh mengajukan ulang dengan
              dokumen yang sesuai.
            </p>
          )}

          {/* Pilih role */}
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium">Role yang diajukan</legend>
            {REQUESTABLE_ROLES.map((r) => (
              <label key={r.value} className="block cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={r.value}
                  checked={role === r.value}
                  onChange={() => setRole(r.value)}
                  className="peer sr-only"
                />
                <div className="space-y-1 rounded-lg border border-[#262d36] px-4 py-3 transition-colors hover:border-[#3a4450] peer-checked:border-[#f5a524] peer-checked:bg-[#1b2027] peer-focus-visible:ring-2 peer-focus-visible:ring-[#f5a524]/60">
                  <p className="font-medium">{r.label}</p>
                  <p className="text-sm text-[#8b95a3]">{r.can}</p>
                  <p className="text-sm text-[#8b95a3]">
                    Contoh dokumen: {r.doc}
                  </p>
                </div>
              </label>
            ))}
          </fieldset>

          {/* Unggah dokumen */}
          <div className="space-y-3">
            <p className="font-medium">Dokumen legalitas</p>
            <label
              htmlFor="doc"
              className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-[#3a4450] bg-[#0e1217] px-4 py-8 text-center transition-colors hover:border-[#f5a524] focus-within:ring-2 focus-within:ring-[#f5a524]/60"
            >
              <span className="font-medium">
                {doc ? "Ganti dokumen" : "Pilih dokumen"}
              </span>
              <span className="text-sm text-[#8b95a3]">
                PDF, JPG, atau PNG, maksimal 10 MB
              </span>
              <input
                id="doc"
                type="file"
                accept={ACCEPT}
                onChange={(e) => onPickFile(e.target.files?.[0])}
                className="sr-only"
              />
            </label>

            {hashing && (
              <p className="text-sm text-[#8b95a3]" aria-live="polite">
                Menghitung hash dokumen…
              </p>
            )}
            {fileError && (
              <p className="text-sm text-[#ff6b6b]">{fileError}</p>
            )}

            {doc && (
              <div className="space-y-2 rounded-lg border border-[#262d36] bg-[#0e1217] p-4 text-sm">
                <p className="break-words font-medium">
                  {doc.name}{" "}
                  <span className="font-normal text-[#8b95a3]">
                    ({formatSize(doc.size)})
                  </span>
                </p>
                <div>
                  <p className="text-[#8b95a3]">Hash dokumen (keccak256)</p>
                  <p className="mt-1 break-all font-mono text-xs">{doc.hash}</p>
                </div>
              </div>
            )}

            <details className="text-sm text-[#8b95a3]">
              <summary className="cursor-pointer hover:text-[#e6eaf0]">
                Apa itu hash dokumen?
              </summary>
              <p className="mt-2 leading-relaxed">
                Hash adalah sidik jari dari isi file. File yang sama selalu
                menghasilkan hash yang sama, dan berubah satu byte saja membuat
                hash-nya berbeda total. Yang masuk ke blockchain hanya hash-nya,
                bukan file-nya. Hash membuktikan bahwa file yang kamu kirim ke
                admin sama dengan yang kamu ajukan, tapi tidak membuktikan
                bahwa dokumennya asli. Keaslian diperiksa admin di luar chain.
              </p>
            </details>
          </div>

          {/* Kirim */}
          <div className="space-y-3">
            <button
              onClick={submit}
              disabled={!canSubmit}
              className="w-full rounded-lg bg-[#f5a524] py-3 font-semibold text-[#1a1203] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {signing
                ? "Menunggu konfirmasi wallet…"
                : confirming
                  ? "Mencatat di blockchain…"
                  : "Ajukan role"}
            </button>
            {blocker && <p className="text-sm text-[#8b95a3]">{blocker}</p>}
            {simMessage && (
              <p className="break-words text-sm text-[#ff6b6b]">
                Transaksi ini akan gagal, jadi belum dikirim: {simMessage}
              </p>
            )}
            <p className="text-sm text-[#8b95a3]">
              Transaksi butuh sedikit ETH Sepolia untuk biaya gas. ETH di
              jaringan uji ini tidak bernilai riil.
            </p>

            <div className="space-y-1 text-sm" aria-live="polite">
              {confirmed && (
                <p className="text-[#3dd68c]">Pengajuan terkirim.</p>
              )}
              {txHash && (
                <a
                  href={`https://sepolia.etherscan.io/tx/${txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#f5a524] underline underline-offset-4"
                >
                  Lihat transaksi di Etherscan
                </a>
              )}
              {error && (
                <p className="break-words text-[#ff6b6b]">
                  {(error as BaseError).shortMessage ?? error.message}
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}