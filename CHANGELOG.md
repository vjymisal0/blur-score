# Changelog

## 1.1.0

- Stricter checks: `calibration` must now be a finite number above 0, and `threshold` a number from 0 to 1. A wrong type rejects with a `TypeError` and a number out of range with a `RangeError`. Before, `calibration: 0` could return `NaN`, a negative value could score a blurry image 1, and a `NaN` threshold always gave `false`, so blurry images passed.
- `options` that is `null` or not an object rejects with a clear `TypeError`.
- README: the package needs Node.js 20.9 or later, not 18.
- Set the package homepage to https://blur-score.vijaymisal.tech.

## 1.0.12

- Raise `engines.node` to `>=20.9.0`. The `sharp` 0.35 dependency already required Node 20.9.0, so Node 18 never worked; the field now says so.
- Update sharp to 0.35.6.
- README follows the package standard: default badge style, License and Support sections.

## 1.0.11

- Set the npm `author` field to Vijay Misal (https://github.com/vjymisal0).

## 1.0.8

- Security: bumped `sharp` to 0.35.5 to fix CVE-2026-96889 (GHSA-wq5f-xc86-pv6w) in its bundled librsvg.

## 1.0.7

- Upgraded Sharp to include current security fixes.

## 1.0.6

- Expanded API documentation and documented limitations.

## 1.0.5

- Added CommonJS compatibility without changing the ESM API.

## 1.0.1

- Documented package metadata and release baseline.
