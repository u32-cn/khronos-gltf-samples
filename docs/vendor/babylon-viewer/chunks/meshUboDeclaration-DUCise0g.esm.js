import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "meshUboDeclaration";
const shader = `struct Mesh {world : mat4x4<f32>,
visibility : f32,};var<uniform> mesh : Mesh;
#define WORLD_UBO
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStoreWGSL[name]) {
    ShaderStore.IncludesShadersStoreWGSL[name] = shader;
}
/** @internal */
const meshUboDeclarationWGSL = { name, shader };

export { meshUboDeclarationWGSL as m };
//# sourceMappingURL=meshUboDeclaration-DUCise0g.esm.js.map
