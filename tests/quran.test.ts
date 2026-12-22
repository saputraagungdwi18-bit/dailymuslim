import { test } from "node:test";
import assert from "node:assert/strict";
import { gabungEdisi, EDISI_TEKS, EDISI_AUDIO, EDISI_TERJEMAHAN } from "@/lib/quran-api";

test("gabungEdisi menyatukan teks Arab, terjemahan, dan audio per ayat", () => {
  const data = [
    { edition: { identifier: EDISI_TEKS }, ayahs: [{ numberInSurah: 1, text: "ARAB-1" }, { numberInSurah: 2, text: "ARAB-2" }] },
    { edition: { identifier: EDISI_AUDIO }, ayahs: [{ numberInSurah: 1, text: "", audio: "https://a/1.mp3" }, { numberInSurah: 2, text: "", audio: "https://a/2.mp3" }] },
    { edition: { identifier: EDISI_TERJEMAHAN }, ayahs: [{ numberInSurah: 1, text: "ID-1" }, { numberInSurah: 2, text: "ID-2" }] },
  ];
  const ayat = gabungEdisi(data);
  assert.equal(ayat.length, 2);
  assert.deepEqual(ayat[0], { numberInSurah: 1, arab: "ARAB-1", terjemahan: "ID-1", audio: "https://a/1.mp3" });
  assert.equal(ayat[1].terjemahan, "ID-2");
});

test("gabungEdisi tetap urut dan tidak menduplikasi ayat", () => {
  const data = [
    { edition: { identifier: EDISI_TEKS }, ayahs: [{ numberInSurah: 2, text: "B" }, { numberInSurah: 1, text: "A" }] },
  ];
  const ayat = gabungEdisi(data);
  assert.deepEqual(ayat.map((a) => a.numberInSurah), [1, 2]);
  assert.equal(ayat.length, 2);
});

test("edisi yang belum ada menghasilkan audio null dan terjemahan kosong", () => {
  const ayat = gabungEdisi([{ edition: { identifier: EDISI_TEKS }, ayahs: [{ numberInSurah: 1, text: "A" }] }]);
  assert.equal(ayat[0].audio, null);
  assert.equal(ayat[0].terjemahan, "");
});
