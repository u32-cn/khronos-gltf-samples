import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "bumpVertexDeclaration";
const shader = `#if defined(BUMP) || defined(BENTNORMAL) || defined(PARALLAX) || defined(CLEARCOAT_BUMP) || defined(ANISOTROPIC)
#if defined(TANGENT) && defined(NORMAL) 
varying mat3 vTBN;
#endif
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const bumpVertexDeclaration = { name, shader };

export { bumpVertexDeclaration as b };
//# sourceMappingURL=bumpVertexDeclaration-C4RLiEsY.esm.js.map
