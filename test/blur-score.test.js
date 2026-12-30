import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { getBlurScore, isBlurry } from '../src/index.js';

const SIZE = 128;

async function makeCheckerboardPng() {
  const raw = Buffer.alloc(SIZE * SIZE);
  const squares = 16;
  const squareSize = SIZE / squares;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cx = Math.floor(x / squareSize);
      const cy = Math.floor(y / squareSize);
      raw[y * SIZE + x] = (cx + cy) % 2 === 0 ? 255 : 0;
    }
  }
  return sharp(raw, { raw: { width: SIZE, height: SIZE, channels: 1 } }).png().toBuffer();
}

test('sharp image scores higher than its blurred version', async () => {
  const sharpPng = await makeCheckerboardPng();
  const blurryPng = await sharp(sharpPng).blur(20).toBuffer();

  const sharpScore = await getBlurScore(sharpPng);
  const blurryScore = await getBlurScore(blurryPng);

  assert.ok(sharpScore > blurryScore, `expected ${sharpScore} > ${blurryScore}`);
});

test('isBlurry respects the threshold', async () => {
  const sharpPng = await makeCheckerboardPng();
  const blurryPng = await sharp(sharpPng).blur(20).toBuffer();

  assert.equal(await isBlurry(blurryPng, 0.5), true);
  assert.equal(await isBlurry(sharpPng, 0.01), false);
});

test('accepts a file path', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'blur-score-'));
  const filePath = join(dir, 'checker.png');
  try {
    await writeFile(filePath, await makeCheckerboardPng());
    const score = await getBlurScore(filePath);
    assert.ok(score >= 0 && score <= 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rejects unsupported input types', async () => {
  await assert.rejects(() => getBlurScore(12345), TypeError);
});

test('rejects a calibration that cannot give a score', async () => {
  const flat = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#888' } }).png().toBuffer();
  for (const calibration of [0, -1, NaN, Infinity]) {
    await assert.rejects(() => getBlurScore(flat, { calibration }), { name: 'RangeError', message: /calibration/ });
    await assert.rejects(() => isBlurry(flat, 0.5, { calibration }), { name: 'RangeError', message: /calibration/ });
  }
  for (const calibration of ['60', null, true]) {
    await assert.rejects(() => getBlurScore(flat, { calibration }), { name: 'TypeError', message: /calibration/ });
  }
});

test('rejects a threshold that is not a number from 0 to 1', async () => {
  const png = await makeCheckerboardPng();
  for (const threshold of [-0.1, 1.1, NaN, Infinity]) {
    await assert.rejects(() => isBlurry(png, threshold), { name: 'RangeError', message: /threshold/ });
  }
  for (const threshold of ['0.5', null, { calibration: 60 }]) {
    await assert.rejects(() => isBlurry(png, threshold), { name: 'TypeError', message: /threshold/ });
  }
});

test('rejects options that are not an object with a clear message', async () => {
  const png = await makeCheckerboardPng();
  for (const options of [null, 60]) {
    await assert.rejects(() => getBlurScore(png, options), { name: 'TypeError', message: /options must be an object/ });
    await assert.rejects(() => isBlurry(png, 0.5, options), { name: 'TypeError', message: /options must be an object/ });
  }
});

test('keeps accepting the ends of each range and missing values', async () => {
  const png = await makeCheckerboardPng();
  assert.equal(await isBlurry(png, 0), false);
  assert.equal(await isBlurry(png, 1), true);
  assert.equal(await isBlurry(png, undefined, { calibration: undefined }), await isBlurry(png));
  assert.ok((await getBlurScore(png, { calibration: 0.001 })) > 0.99);
});
