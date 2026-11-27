import { S as ShaderStore } from './index-YUUNvd9r.esm.js';

// Do not edit.
const name = "logDepthFragment";
const shader = `#ifdef LOGARITHMICDEPTH
gl_FragDepthEXT=log2(vFragmentDepth)*logarithmicDepthConstant*0.5;
#endif
`;
// Sideeffect
if (!ShaderStore.IncludesShadersStore[name]) {
    ShaderStore.IncludesShadersStore[name] = shader;
}
/** @internal */
const logDepthFragment = { name, shader };

export { logDepthFragment as l };
//# sourceMappingURL=logDepthFragment-lscPhs3z.esm.js.map
