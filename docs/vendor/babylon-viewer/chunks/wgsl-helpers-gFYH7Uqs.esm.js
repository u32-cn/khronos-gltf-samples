// src/shader/wgsl-helpers.ts
/** Dither noise function.
*  Pure math — no UBO dependency. */
var WGSL_DITHER = `fn dither(seed:vec2<f32>,varianceAmount:f32)->f32{let rand=fract(sin(dot(seed,vec2<f32>(12.9898,78.233)))*43758.5453);let normVariance=varianceAmount/255.0;return mix(-normVariance,normVariance,rand);}`;
/** Noise-disabled replacement for shaders that still call dither(). */
var WGSL_NO_DITHER = "fn dither(a:vec2<f32>,b:f32)->f32{return 0.0;}";

export { WGSL_DITHER as W, WGSL_NO_DITHER as a };
//# sourceMappingURL=wgsl-helpers-gFYH7Uqs.esm.js.map
