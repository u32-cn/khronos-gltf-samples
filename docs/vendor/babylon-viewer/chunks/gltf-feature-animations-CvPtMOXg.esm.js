// src/loader-gltf/gltf-feature-animations.ts
var feature = {
	id: "_animations",
	async applyAsset(meshes, _root, ctx) {
		const [{ parseAnimationData }, { createAnimationGroups }] = await Promise.all([import('./gltf-animation-DCoSQwDn.esm.js'), import('./index-1Hw1A2RQ.esm.js').then(function (n) { return n.bl; })]);
		const animData = parseAnimationData(ctx._json, ctx._binChunk, meshes, ctx._parentMap, ctx._worldMatrixCache, ctx._nodeMap, ctx._boneOverrides);
		if (!animData) return {};
		return { animationGroups: createAnimationGroups(animData) };
	}
};

export { feature as default };
//# sourceMappingURL=gltf-feature-animations-CvPtMOXg.esm.js.map
