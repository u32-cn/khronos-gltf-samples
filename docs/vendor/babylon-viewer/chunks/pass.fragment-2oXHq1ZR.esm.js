import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "passPixelShader";
const shader = `varying vec2 vUV;uniform sampler2D textureSampler;
#define CUSTOM_FRAGMENT_DEFINITIONS
void main(void) 
{gl_FragColor=texture2D(textureSampler,vUV);}`;
// Sideeffect
if (!ShaderStore.ShadersStore[name]) {
    ShaderStore.ShadersStore[name] = shader;
}
/** @internal */
const passPixelShader = { name, shader };

export { passPixelShader };
//# sourceMappingURL=pass.fragment-2oXHq1ZR.esm.js.map
