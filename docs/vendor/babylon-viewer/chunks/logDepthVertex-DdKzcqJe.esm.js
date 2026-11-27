import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "logDepthVertex";
const shader = `#ifdef LOGARITHMICDEPTH
vertexOutputs.vFragmentDepth=1.0+vertexOutputs.position.w;vertexOutputs.position.z=log2(max(0.000001,vertexOutputs.vFragmentDepth))*uniforms.logarithmicDepthConstant;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const logDepthVertexWGSL = { name, shader };

export { logDepthVertexWGSL as l };
//# sourceMappingURL=logDepthVertex-DdKzcqJe.esm.js.map
