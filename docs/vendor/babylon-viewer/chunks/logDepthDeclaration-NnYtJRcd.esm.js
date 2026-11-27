import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "logDepthDeclaration";
const shader = `#ifdef LOGARITHMICDEPTH
uniform logarithmicDepthConstant: f32;varying vFragmentDepth: f32;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const logDepthDeclarationWGSL = { name, shader };

export { logDepthDeclarationWGSL as l };
//# sourceMappingURL=logDepthDeclaration-NnYtJRcd.esm.js.map
