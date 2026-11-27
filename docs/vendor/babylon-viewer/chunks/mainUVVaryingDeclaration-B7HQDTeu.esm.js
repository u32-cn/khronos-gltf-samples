import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "mainUVVaryingDeclaration";
const shader = `#ifdef MAINUV{X}
varying vec2 vMainUV{X};
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const mainUVVaryingDeclaration = { name, shader };

export { mainUVVaryingDeclaration as m };
//# sourceMappingURL=mainUVVaryingDeclaration-B7HQDTeu.esm.js.map
