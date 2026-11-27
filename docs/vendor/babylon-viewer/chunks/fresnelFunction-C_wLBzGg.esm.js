import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "fresnelFunction";
const shader = `#ifdef FRESNEL
fn computeFresnelTerm(viewDirection: vec3f,worldNormal: vec3f,bias: f32,power: f32)->f32
{let fresnelTerm: f32=pow(bias+abs(dot(viewDirection,worldNormal)),power);return clamp(fresnelTerm,0.,1.);}
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const fresnelFunctionWGSL = { name, shader };

export { fresnelFunctionWGSL as f };
//# sourceMappingURL=fresnelFunction-C_wLBzGg.esm.js.map
