import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "shadowMapFragmentSoftTransparentShadow";
const shader = `#if SM_SOFTTRANSPARENTSHADOW==1
if ((bayerDither8(floor(mod(gl_FragCoord.xy,8.0))))/64.0>=softTransparentShadowSM.x*alpha) discard;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const shadowMapFragmentSoftTransparentShadow = { name, shader };

export { shadowMapFragmentSoftTransparentShadow };
//# sourceMappingURL=shadowMapFragmentSoftTransparentShadow-Dw7iUamV.esm.js.map
