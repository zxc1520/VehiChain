import { keccak256 } from "viem";

// Menghitung keccak256 dari ISI FILE (byte mentah), seluruhnya di browser.
// File tidak dikirim ke server mana pun. Hasilnya (bytes32) itulah yang
// dikirim ke requestRole(role, docHash).
//
// Admin harus memakai fungsi yang sama persis untuk mencocokkan file yang
// diterima dengan hash di blockchain. Satu byte berbeda = hash berbeda.
export async function hashFile(file: File): Promise<`0x${string}`> {
  const buffer = await file.arrayBuffer();
  return keccak256(new Uint8Array(buffer));
}