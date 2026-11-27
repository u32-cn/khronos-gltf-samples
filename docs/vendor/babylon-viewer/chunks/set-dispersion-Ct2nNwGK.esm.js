import { a4 as _registerPbrSceneHook } from './index-1Hw1A2RQ.esm.js';
import { r as registerPbrTransmission, a as _setDispersionSampleWgsl } from './pbr-transmission-ext-BilmO42n.esm.js';
import './generate-mipmaps-_Zo6f8of.esm.js';

// src/material/pbr/fragments/refraction-dispersion-wgsl.ts
var DISPERSION_SAMPLE_WGSL = `let eta=material.refractionParams.y;let realIOR=1.0/eta;let spread=0.04*material.volumeParams.w*(realIOR-1.0);let etaR=1.0/(realIOR-spread);let etaB=1.0/(realIOR+spread);let cpR=scene.viewProjection*vec4<f32>(input.worldPos+refract(-V,N,etaR)*th,1.0);let cpG=scene.viewProjection*vec4<f32>(input.worldPos+refract(-V,N,eta)*th,1.0);let cpB=scene.viewProjection*vec4<f32>(input.worldPos+refract(-V,N,etaB)*th,1.0);let uvR=(cpR.xy/cpR.w)*vec2<f32>(0.5,-0.5)+vec2<f32>(0.5,0.5);let uvG=(cpG.xy/cpG.w)*vec2<f32>(0.5,-0.5)+vec2<f32>(0.5,0.5);let uvB=(cpB.xy/cpB.w)*vec2<f32>(0.5,-0.5)+vec2<f32>(0.5,0.5);let er=vec3<f32>(textureSampleLevel(refractionTexture,refractionSampler_,uvR,lv).r,textureSampleLevel(refractionTexture,refractionSampler_,uvG,lv).g,textureSampleLevel(refractionTexture,refractionSampler_,uvB,lv).b)*material.environmentIntensity;`;

// src/material/pbr/set-dispersion.ts
/** Add chromatic dispersion to `mat`'s refraction: the refracted ray is split into
*  per-RGB indices of refraction. `dispersion` is Babylon's empirical dispersion
*  strength (glTF's `KHR_materials_dispersion.dispersion` maps to `20 / dispersion`).
*  Requires transmission and volume — use with {@link setPbrTransmission} and a
*  `subsurface.thickness`. Call before the scene is first built. */
function setPbrDispersion(mat, dispersion) {
	((mat._subsurface ??= {}).refraction ??= {}).dispersion = dispersion;
	_setDispersionSampleWgsl(DISPERSION_SAMPLE_WGSL);
	_registerPbrSceneHook(registerPbrTransmission);
}

export { setPbrDispersion };
//# sourceMappingURL=set-dispersion-Ct2nNwGK.esm.js.map
