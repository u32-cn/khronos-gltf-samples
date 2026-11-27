import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "mainUVVaryingDeclaration";
const shader = `#ifdef MAINUV{X}
varying vMainUV{X}: vec2f;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const mainUVVaryingDeclarationWGSL = { name, shader };

export { mainUVVaryingDeclarationWGSL as m };
//# sourceMappingURL=mainUVVaryingDeclaration-CW_-IrOc.esm.js.map
