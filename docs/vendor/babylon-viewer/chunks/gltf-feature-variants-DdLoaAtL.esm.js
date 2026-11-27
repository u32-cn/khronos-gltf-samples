import { Z as acquireTexture } from './index-1Hw1A2RQ.esm.js';
import { c as collectPbrBoundTextures, r as releaseTexture } from './collect-pbr-bound-textures-BQAAex9R.esm.js';
import { _ as _registerAssetContainerSceneCleanup } from './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/loader-gltf/gltf-feature-variants.ts
function createVariantTextureSetup(data) {
	const textures = [data.originals, ...Object.values(data.variants)].flat().flatMap(({ material }) => collectPbrBoundTextures(material));
	return (scene, container) => {
		textures.forEach(acquireTexture);
		_registerAssetContainerSceneCleanup(container, scene, () => textures.forEach(releaseTexture));
	};
}
var feature = {
	id: "KHR_materials_variants",
	async applyAsset(meshes, _root, ctx) {
		const variantNames = ctx._json.extensions?.KHR_materials_variants?.variants?.map((v) => v.name);
		if (!variantNames?.length) return {};
		const { loadVariantMaterials } = await import('./gltf-variants-B4q-CveT.esm.js');
		const materialVariants = await loadVariantMaterials(ctx._json, ctx._binChunk, ctx._baseUrl, variantNames, meshes, ctx._engine, ctx._matExts, ctx._runMatExts, ctx._wrapTex);
		return {
			materialVariants,
			_sceneSetup: createVariantTextureSetup(materialVariants)
		};
	}
};

export { feature as default };
//# sourceMappingURL=gltf-feature-variants-DdLoaAtL.esm.js.map
