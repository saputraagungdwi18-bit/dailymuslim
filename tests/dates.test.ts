import { test } from "node:test";
import assert from "node:assert/strict";
import { formatHijri } from "@/lib/dates";

// Tanggal dibuat dengan konstruktor lokal agar tidak bergantung pada zona waktu mesin.
test("formatHijri menampilkan nama bulan Hijriah yang benar, bukan nama bulan Masehi", () => {
  const text = formatHijri(new Date(2026, 11, 23));
  assert.equal(text, "14 Rajab 1448 H");
});

test("formatHijri selalu memakai nama bulan dari daftar Hijriah", () => {
  const names = ["Muharram", "Safar", "Rabiulawal", "Rabiulakhir", "Jumadilawal", "Jumadilakhir", "Rajab", "Syakban", "Ramadan", "Syawal", "Zulkaidah", "Zulhijah"];
  const text = formatHijri(new Date(2026, 0, 1));
  assert.ok(names.some((n) => text.includes(n)), text);
  assert.ok(text.endsWith(" H"), text);
});
