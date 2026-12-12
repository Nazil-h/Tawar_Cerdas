import test from 'node:test';
import assert from 'node:assert/strict';
import { canSubmitAnalysis, MAX_FILE_SIZE_BYTES, validateImageFiles } from './validation';
import { formatRupiah, formatThousands, parseRupiahInput } from './formatters';

test('validateImageFiles accepts up to 3 valid images and rejects the 4th', () => {
  const files = [
    { name: 'foto1.jpg', type: 'image/jpeg', size: 1024 * 500 },
    { name: 'foto2.png', type: 'image/png', size: 1024 * 800 },
    { name: 'foto3.webp', type: 'image/webp', size: 1024 * 900 },
    { name: 'foto4.jpg', type: 'image/jpeg', size: 1024 * 400 },
  ];

  const result = validateImageFiles(files, 0);
  assert.equal(result.accepted.length, 3);
  assert.ok(result.error?.includes('Maksimal 3 foto'));
});

test('validateImageFiles rejects adding photo when 3 already exist', () => {
  const result = validateImageFiles(
    [{ name: 'foto4.jpg', type: 'image/jpeg', size: 1000 }],
    3,
  );
  assert.equal(result.accepted.length, 0);
  assert.ok(result.error?.includes('Maksimal 3 foto'));
});

test('validateImageFiles rejects non-image files', () => {
  const result = validateImageFiles(
    [{ name: 'catatan.txt', type: 'text/plain', size: 512 }],
    0,
  );
  assert.equal(result.accepted.length, 0);
  assert.ok(result.error?.includes('bukan gambar'));
});

test('validateImageFiles rejects files larger than 5 MB', () => {
  const result = validateImageFiles(
    [{ name: 'besar.jpg', type: 'image/jpeg', size: MAX_FILE_SIZE_BYTES + 1 }],
    0,
  );
  assert.equal(result.accepted.length, 0);
  assert.ok(result.error?.includes('melebihi 5 MB'));
});

test('canSubmitAnalysis enforces >= 1 photo, positive price, and not loading', () => {
  assert.equal(canSubmitAnalysis(0, 1500000, false), false);
  assert.equal(canSubmitAnalysis(1, 0, false), false);
  assert.equal(canSubmitAnalysis(1, 1500000, true), false);
  assert.equal(canSubmitAnalysis(4, 1500000, false), false);
  assert.equal(canSubmitAnalysis(1, 1500000, false), true);
  assert.equal(canSubmitAnalysis(3, 50000, false), true);
});

test('Rupiah formatters parse and format Indonesian currency cleanly', () => {
  assert.equal(parseRupiahInput('Rp 2.500.000'), 2500000);
  assert.equal(formatThousands(2500000), '2.500.000');
  assert.equal(formatRupiah(2500000), 'Rp 2.500.000');
  assert.equal(parseRupiahInput('abc'), 0);
});
