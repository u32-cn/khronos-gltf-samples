import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name$1 = "fogVertexDeclaration";
const shader$1 = `#ifdef FOG
varying vec3 vFogDistance;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name$1]) {
    ShaderStore.IncludesShadersStore[name$1] = shader$1;
}
/** @internal */
const fogVertexDeclaration = { name: name$1, shader: shader$1 };

// Do not edit.
const name = "fogVertex";
const shader = `#ifdef FOG
vFogDistance=(view*worldPos).xyz;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const fogVertex = { name, shader };

export { fogVertex as a, fogVertexDeclaration as f };
//# sourceMappingURL=fogVertex-DC3AZ4Sq.esm.js.map
