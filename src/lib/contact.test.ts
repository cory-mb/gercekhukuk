import { test } from "node:test";
import assert from "node:assert/strict";
import { validateAttachment, ATTACHMENT_MAX_BYTES } from "./contact.ts";

const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);

test("PDF, DOCX, DOC ve JPG imzalı dosyalar kabul edilir", () => {
  assert.equal(validateAttachment("a.pdf", pdf).ok, true);
  assert.equal(validateAttachment("a.DOCX", new Uint8Array([0x50, 0x4b, 0x03, 0x04])).ok, true);
  assert.equal(validateAttachment("a.doc", new Uint8Array([0xd0, 0xcf, 0x11, 0xe0])).ok, true);
  assert.equal(validateAttachment("a.jpeg", new Uint8Array([0xff, 0xd8, 0xff, 0xe0])).ok, true);
});

test("uzantı ile içerik uyuşmazsa veya tür desteklenmiyorsa reddedilir", () => {
  assert.deepEqual(validateAttachment("a.pdf", new Uint8Array([0x4d, 0x5a, 0x90])), { ok: false, error: "attachmentType" });
  assert.deepEqual(validateAttachment("a.exe", pdf), { ok: false, error: "attachmentType" });
  assert.deepEqual(validateAttachment("a", pdf), { ok: false, error: "attachmentType" });
});

test("5 MB üstü reddedilir, dosya adı temizlenir", () => {
  const big = new Uint8Array(ATTACHMENT_MAX_BYTES + 1);
  big.set(pdf);
  assert.deepEqual(validateAttachment("a.pdf", big), { ok: false, error: "attachmentSize" });
  const r = validateAttachment('../x"y.pdf', pdf);
  assert.equal(r.ok && r.filename, ".._x_y.pdf");
});
