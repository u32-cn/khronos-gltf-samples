import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "meshUboDeclaration";
const shader = `#ifdef WEBGL2
uniform mat4 world;uniform float visibility;
#else
layout(std140,column_major) uniform;uniform Mesh
{mat4 world;float visibility;};
#endif
#define WORLD_UBO
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const meshUboDeclaration = { name, shader };

export { meshUboDeclaration as m };
//# sourceMappingURL=meshUboDeclaration-D7T9h6g5.esm.js.map
