import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "clearQuadPixelShader";
const shader = `uniform color: vec4f;@fragment
fn main(input: FragmentInputs)->FragmentOutputs {fragmentOutputs.color=uniforms.color;}
`;
// Sideeffect
if (!ShaderStore.ShadersStoreWGSL[name]) {
    ShaderStore.ShadersStoreWGSL[name] = shader;
}
/** @internal */
const clearQuadPixelShaderWGSL = { name, shader };

export { clearQuadPixelShaderWGSL };
//# sourceMappingURL=clearQuad.fragment-CxHp1tt7.esm.js.map
