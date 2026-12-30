import { loadImageBuffer } from './loadImage.js';
import { computeLaplacianVariance, varianceToScore } from './laplacian.js';

function checkOptions(options) {
  if (options === null || typeof options !== 'object') {
    throw new TypeError('options must be an object');
  }
  const { calibration } = options;
  if (calibration === undefined) return;
  if (typeof calibration !== 'number') {
    throw new TypeError(`options.calibration must be a number, got ${calibration === null ? 'null' : typeof calibration}`);
  }
  if (!Number.isFinite(calibration) || calibration <= 0) {
    throw new RangeError(`options.calibration must be a finite number above 0, got ${calibration}`);
  }
}

function checkThreshold(threshold) {
  if (typeof threshold !== 'number') {
    throw new TypeError(`threshold must be a number, got ${threshold === null ? 'null' : typeof threshold}`);
  }
  if (!(threshold >= 0 && threshold <= 1)) {
    throw new RangeError(`threshold must be between 0 and 1, got ${threshold}`);
  }
}

/**
 * Computes a sharpness score for an image in the range [0, 1].
 * 1 means very sharp, 0 means very blurry.
 * @param {string | Buffer | Uint8Array} input - File path, http(s) URL, or image bytes.
 * @param {{ calibration?: number }} [options]
 * @returns {Promise<number>}
 */
export async function getBlurScore(input, options = {}) {
  checkOptions(options);
  const buffer = await loadImageBuffer(input);
  const variance = await computeLaplacianVariance(buffer);
  return varianceToScore(variance, options.calibration);
}

/**
 * Determines whether an image is blurry relative to a sharpness threshold.
 * An image is considered blurry when its sharpness score is below `threshold`.
 * @param {string | Buffer | Uint8Array} input - File path, http(s) URL, or image bytes.
 * @param {number} [threshold=0.5] - Sharpness score below which an image counts as blurry (0-1).
 * @param {{ calibration?: number }} [options]
 * @returns {Promise<boolean>}
 */
export async function isBlurry(input, threshold = 0.5, options = {}) {
  checkThreshold(threshold);
  const score = await getBlurScore(input, options);
  return score < threshold;
}
