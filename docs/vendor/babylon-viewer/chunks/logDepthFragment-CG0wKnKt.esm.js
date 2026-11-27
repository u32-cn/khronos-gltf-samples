import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "logDepthFragment";
const shader = `#ifdef LOGARITHMICDEPTH
fragmentOutputs.fragDepth=log2(fragmentInputs.vFragmentDepth)*uniforms.logarithmicDepthConstant*0.5;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const logDepthFragmentWGSL = { name, shader };

export { logDepthFragmentWGSL as l };
//# sourceMappingURL=logDepthFragment-CG0wKnKt.esm.js.map
