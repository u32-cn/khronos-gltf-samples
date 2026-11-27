import { aj as releaseTextureAllocation, ak as _getPbrExts } from './index-1Hw1A2RQ.esm.js';

// src/resource/texture-release.ts
/** Decrement ref count on a Texture2D. Destroys, notifies, then records zero at release. */
function releaseTexture(texture) {
	return releaseTextureAllocation(texture.texture, texture);
}

// src/material/pbr/collect-pbr-bound-textures.ts
/** Collect all non-null textures referenced by a PBR material, including registered extensions. */
function collectPbrBoundTextures(mat) {
	const textures = [];
	for (const texture of [
		mat.baseColorTexture,
		mat.normalTexture,
		mat.ormTexture,
		mat.occlusionTexture,
		mat.emissiveTexture,
		mat.specGlossTexture
	]) if (texture) textures.push(texture);
	for (const extension of _getPbrExts().values()) extension.textures?.(mat, textures);
	return textures;
}

export { collectPbrBoundTextures as c, releaseTexture as r };
//# sourceMappingURL=collect-pbr-bound-textures-BQAAex9R.esm.js.map
