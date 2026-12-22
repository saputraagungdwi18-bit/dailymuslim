import { test } from "node:test";
import assert from "node:assert/strict";
import { DZIKIR, KATEGORI_LIST } from "@/lib/data/dhikr";
import { kategoriSelesai, ringkasanZikir, dzikirByKategori, persen, isKategori } from "@/lib/dhikr";

test("setiap zikir punya id unik dan semua field wajib terisi", () => {
  const ids = new Set<string>();
  for (const d of DZIKIR) {
    assert.equal(ids.has(d.id), false, `id duplikat: ${d.id}`);
    ids.add(d.id);
    assert.ok(d.teks_arab.trim().length > 0, `teks_arab kosong: ${d.id}`);
    assert.ok(d.transliterasi.trim().length > 0, `transliterasi kosong: ${d.id}`);
    assert.ok(d.terjemahan_id.trim().length > 0, `terjemahan kosong: ${d.id}`);
    assert.ok(d.sumber.trim().length > 0, `sumber kosong: ${d.id}`);
    assert.ok(Number.isInteger(d.target_default) && d.target_default > 0, `target tidak valid: ${d.id}`);
    assert.ok(d.kategori.length > 0, `kategori kosong: ${d.id}`);
    for (const k of d.kategori) assert.ok(KATEGORI_LIST.includes(k), `kategori tidak dikenal: ${d.id}`);
  }
});

test("setiap kategori memiliki minimal satu zikir", () => {
  for (const k of KATEGORI_LIST) {
    assert.ok(dzikirByKategori(k).length > 0, `kategori kosong: ${k}`);
  }
});

test("teks Arab tidak mengandung huruf Latin", () => {
  for (const d of DZIKIR) {
    assert.equal(/[A-Za-z]/.test(d.teks_arab), false, `teks_arab memuat huruf Latin: ${d.id}`);
  }
});

test("kategori belum selesai jika ada zikir yang belum mencapai target", () => {
  const pagi = dzikirByKategori("pagi");
  const progress: Record<string, { jumlah: number; target: number }> = {};
  for (const d of pagi.slice(0, -1)) progress[d.id] = { jumlah: d.target_default, target: d.target_default };
  assert.equal(kategoriSelesai("pagi", progress), false);
});

test("kategori selesai jika semua zikir sudah mencapai target", () => {
  const progress: Record<string, { jumlah: number; target: number }> = {};
  for (const d of dzikirByKategori("pagi")) progress[d.id] = { jumlah: d.target_default, target: d.target_default };
  assert.equal(kategoriSelesai("pagi", progress), true);
});

test("ringkasan tanpa data menghasilkan adaData false dan tidak ada kategori selesai", () => {
  const r = ringkasanZikir({});
  assert.equal(r.adaData, false);
  assert.deepEqual(r.selesai, []);
});

test("ringkasan menyebut kategori yang selesai", () => {
  const progress: Record<string, { jumlah: number; target: number }> = {};
  for (const d of dzikirByKategori("petang")) progress[d.id] = { jumlah: d.target_default, target: d.target_default };
  const r = ringkasanZikir(progress);
  assert.equal(r.adaData, true);
  assert.deepEqual(r.selesai, ["petang"]);
});

test("persen dibatasi 0..100 dan aman dari target nol", () => {
  assert.equal(persen(50, 100), 50);
  assert.equal(persen(250, 100), 100);
  assert.equal(persen(5, 0), 0);
});

test("isKategori hanya menerima kategori yang dikenal", () => {
  assert.equal(isKategori("pagi"), true);
  assert.equal(isKategori("leaderboard"), false);
});
