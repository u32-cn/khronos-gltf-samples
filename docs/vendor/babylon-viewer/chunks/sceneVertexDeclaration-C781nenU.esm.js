import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "sceneVertexDeclaration";
const shader = `uniform mat4 viewProjection;
#ifdef MULTIVIEW
uniform mat4 viewProjectionR;
#endif
uniform mat4 view;uniform mat4 projection;uniform vec4 vEyePosition;
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const sceneVertexDeclaration = { name, shader };

export { sceneVertexDeclaration as s };
//# sourceMappingURL=sceneVertexDeclaration-C781nenU.esm.js.map
