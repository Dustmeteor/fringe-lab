/* Fringe Lab: all public lengths have explicit units; no DOM or dependencies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FringeLab = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function positive(value, name) {
    if (!Number.isFinite(value) || value <= 0) throw new RangeError(name + ' must be finite and positive');
    return value;
  }

  function fringeSpacingMm(wavelengthNm, slitGapMm, screenDistanceM) {
    positive(wavelengthNm, 'wavelengthNm');
    positive(slitGapMm, 'slitGapMm');
    positive(screenDistanceM, 'screenDistanceM');
    // lambda [nm] * D [m] / d [mm] -> delta x [mm]
    return positive((wavelengthNm * 0.001) * screenDistanceM / slitGapMm, 'fringe spacing');
  }

  function relativeIntensity(xMm, spacingMm) {
    if (!Number.isFinite(xMm)) throw new RangeError('xMm must be finite');
    positive(spacingMm, 'spacingMm');
    // Reduce first to avoid very large arguments to cosine.
    const fraction = (xMm % spacingMm) / spacingMm;
    return Math.cos(Math.PI * fraction) ** 2;
  }

  return Object.freeze({ fringeSpacingMm, relativeIntensity });
});
