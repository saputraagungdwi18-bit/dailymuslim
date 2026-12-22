import { test } from "node:test";
import assert from "node:assert/strict";
import {
  JENIS,
  JENIS_IDS,
  aktivitasHarian,
  isJenis,
  isValidDateKey,
  konsistensi,
  lastDays,
  setRow,
  totalsByJenis,
  valueOf,
  type LogRow,
} from "@/lib/tracker";

test("lastDays menghasilkan N tanggal berurutan yang berakhir di endKey", () => {
  const keys = lastDays("2026-12-22", 3);
  assert.deepEqual(keys, ["2026-12-20", "2026-12-21", "2026-12-22"]);
});

test("lastDays melewati batas bulan dan tahun", () => {
  assert.deepEqual(lastDays("2027-01-02", 3), ["2026-12-31", "2027-01-01", "2027-01-02"]);
});

test("isJenis dan isValidDateKey menolak nilai tidak valid", () => {
  assert.equal(isJenis("sedekah"), true);
  assert.equal(isJenis("leaderboard"), false);
  assert.equal(isValidDateKey("2026-02-29"), false);
  assert.equal(isValidDateKey("2026-12-22"), true);
});

test("setRow mengganti baris yang sama dan tidak menduplikasi", () => {
  let rows: LogRow[] = [];
  rows = setRow(rows, "sedekah", "2026-12-22", 1);
  rows = setRow(rows, "sedekah", "2026-12-22", 4);
  assert.equal(rows.length, 1);
  assert.equal(valueOf(rows, "sedekah", "2026-12-22"), 4);
});

test("totals hanya menghitung rentang yang diminta", () => {
  const keys = lastDays("2026-12-22", 7);
  const rows: LogRow[] = [
    { jenis: "sedekah", tanggal: "2026-12-22", jumlah: 2 },
    { jenis: "sedekah", tanggal: "2026-12-10", jumlah: 9 }, // di luar rentang
    { jenis: "zikir_pagi", tanggal: "2026-12-21", jumlah: 1 },
  ];
  const t = totalsByJenis(rows, keys);
  assert.equal(t.sedekah.total, 2);
  assert.equal(t.sedekah.hariAktif, 1);
  assert.equal(t.zikir_pagi.total, 1);
});

test("konsistensi menghitung persen hari yang ada aktivitas", () => {
  const keys = lastDays("2026-12-22", 4);
  const rows: LogRow[] = [
    { jenis: "baca_quran", tanggal: "2026-12-19", jumlah: 1 },
    { jenis: "baca_quran", tanggal: "2026-12-22", jumlah: 0 }, // nol tidak dihitung
  ];
  assert.equal(konsistensi(rows, keys), 25);
  assert.equal(konsistensi([], keys), 0);
});

test("aktivitasHarian menghitung jenis yang berbeda per hari", () => {
  const keys = ["2026-12-21", "2026-12-22"];
  const rows: LogRow[] = [
    { jenis: "zikir_pagi", tanggal: "2026-12-22", jumlah: 1 },
    { jenis: "sedekah", tanggal: "2026-12-22", jumlah: 3 },
    { jenis: "sedekah", tanggal: "2026-12-22", jumlah: 5 },
  ];
  const a = aktivitasHarian(rows, keys);
  assert.equal(a[0].jenisAktif, 0);
  assert.equal(a[1].jenisAktif, 2);
});

test("setiap jenis punya batas maksimum yang masuk akal dan label", () => {
  assert.equal(JENIS_IDS.length, 7);
  for (const j of JENIS) {
    assert.ok(j.max >= 1, `max tidak valid: ${j.id}`);
    assert.ok(j.label.length > 0);
  }
});
