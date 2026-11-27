import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "bumpVertexDeclaration";
const shader = `#if defined(BUMP) || defined(BENTNORMAL) || defined(PARALLAX) || defined(CLEARCOAT_BUMP) || defined(ANISOTROPIC)
#if defined(TANGENT) && defined(NORMAL) 
varying vTBN0: vec3f;varying vTBN1: vec3f;varying vTBN2: vec3f;
#endif
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const bumpVertexDeclarationWGSL = { name, shader };

export { bumpVertexDeclarationWGSL as b };
//# sourceMappingURL=bumpVertexDeclaration-BqHoOWQJ.esm.js.map
