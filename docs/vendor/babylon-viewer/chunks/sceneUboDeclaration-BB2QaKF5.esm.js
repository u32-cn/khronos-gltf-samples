import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "sceneUboDeclaration";
const shader = `layout(std140,column_major) uniform;uniform Scene {mat4 viewProjection;
#ifdef MULTIVIEW
mat4 viewProjectionR;
#endif 
mat4 view;mat4 projection;vec4 vEyePosition;mat4 inverseProjection;};
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const sceneUboDeclaration = { name, shader };

export { sceneUboDeclaration as s };
//# sourceMappingURL=sceneUboDeclaration-BB2QaKF5.esm.js.map
