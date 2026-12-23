import { test } from "node:test";
import assert from "node:assert/strict";
import { DOA, DOA_QURAN, KATEGORI_DOA } from "@/lib/data/doa";

test("setiap doa punya id unik, teks Arab, sumber, dan kategori yang dikenal", () => {
  const ids = new Set<string>();
  const kategoriIds = new Set(KATEGORI_DOA.map((k) => k.id));
  for (const d of DOA) {
    assert.equal(ids.has(d.id), false, `id duplikat: ${d.id}`);
    ids.add(d.id);
    assert.ok(d.teks_arab.trim().length > 0, `teks_arab kosong: ${d.id}`);
    assert.ok(d.sumber.trim().length > 0, `sumber kosong: ${d.id}`);
    assert.ok(kategoriIds.has(d.kategori), `kategori tidak dikenal: ${d.id}`);
    assert.equal(/[A-Za-z]/.test(d.teks_arab), false, `teks Arab memuat huruf Latin: ${d.id}`);
  }
});

test("kategori yang ditandai tersedia punya minimal satu doa", () => {
  for (const k of KATEGORI_DOA.filter((x) => x.tersedia)) {
    const ada = DOA.some((d) => d.kategori === k.id) || DOA_QURAN.some((d) => d.kategori === k.id);
    assert.ok(ada, `kategori tersedia tanpa doa: ${k.id}`);
  }
});

test("kategori yang belum tersedia tidak punya doa", () => {
  for (const k of KATEGORI_DOA.filter((x) => !x.tersedia)) {
    assert.equal(DOA.some((d) => d.kategori === k.id) || DOA_QURAN.some((d) => d.kategori === k.id), false, `kategori belum tersedia tetapi ada doa: ${k.id}`);
  }
});

test("rujukan Al-Qur'an valid: surah 1-114 dan ayat minimal 1, id unik", () => {
  const ids = new Set<string>();
  for (const d of DOA_QURAN) {
    assert.equal(ids.has(d.id), false, `id duplikat: ${d.id}`);
    ids.add(d.id);
    assert.ok(d.referensi.length > 0);
    for (const r of d.referensi) {
      assert.ok(Number.isInteger(r.surah) && r.surah >= 1 && r.surah <= 114, `surah tidak valid: ${d.id}`);
      assert.ok(Number.isInteger(r.ayat) && r.ayat >= 1, `ayat tidak valid: ${d.id}`);
    }
  }
});
