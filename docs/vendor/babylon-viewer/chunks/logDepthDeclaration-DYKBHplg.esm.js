import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "logDepthDeclaration";
const shader = `#ifdef LOGARITHMICDEPTH
uniform float logarithmicDepthConstant;varying float vFragmentDepth;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const logDepthDeclaration = { name, shader };

export { logDepthDeclaration as l };
//# sourceMappingURL=logDepthDeclaration-DYKBHplg.esm.js.map
