import { T as ThrowLiteError, Q as assembleEnvironmentTextures, R as acquireGPUTexture, V as releaseGPUTexture, W as loadBrdfImage, X as parseEnvFile } from './index-1Hw1A2RQ.esm.js';

// src/loader-env/environment-recovery.ts
/** @internal Rebuild scene environment resources while preserving the EnvironmentTextures identity. */
async function rebuildSceneEnvironment(engine, scene) {
	const current = scene._envTextures;
	if (!current) return;
	const source = scene._envRecoverySource;
	if (!source) ThrowLiteError(220);
	const sphericalHarmonics = current.sphericalHarmonics;
	scene._envTextures = void 0;
	let replacement;
	if (source.kind === "env") replacement = await reloadEnvironmentTextures(engine, source, sphericalHarmonics);
	else {
		const parser = await import('./index-1Hw1A2RQ.esm.js').then(function (n) { return n.bo; });
		const pipeline = await import('./esm-directional-shadow-generator-BLWomdsF.esm.js').then(function (n) { return n.h; });
		const buffer = await fetchRecoverySource(source.url);
		const hdr = parser.parseRGBE(buffer);
		const irradianceSH = parser.computeSHFromEquirect(hdr.data, hdr.width, hdr.height);
		const sourceCube = pipeline.equirectToCubemapGPU(engine, hdr, source.faceSize);
		const specularCube = pipeline.prefilterCubemapGPU(engine, sourceCube, source.faceSize, Math.floor(Math.log2(source.faceSize)) + 1);
		replacement = assembleEnvironmentTextures(specularCube, pipeline.generateBrdfLut(engine), irradianceSH, pipeline.HDR_LOD_GENERATION_SCALE, engine, sphericalHarmonics);
	}
	Object.assign(current, replacement);
	const { specularCube, brdfLut } = current;
	acquireGPUTexture(specularCube);
	acquireGPUTexture(brdfLut);
	scene._disposables.push(() => {
		releaseGPUTexture(specularCube);
		releaseGPUTexture(brdfLut);
	});
	scene._envTextures = current;
	scene._envRecoverySource = source;
}
async function reloadEnvironmentTextures(engine, source, sphericalHarmonics) {
	const brdfPromise = loadBrdfImage(source.brdfUrl);
	brdfPromise.catch(() => {});
	const buffer = await fetchRecoverySource(source.url);
	const { faceBlobs, irradianceSH, width, mipCount } = parseEnvFile(buffer);
	const faceImages = await Promise.all(faceBlobs.map((blob) => createImageBitmap(blob, {
		premultiplyAlpha: "none",
		colorSpaceConversion: "none"
	})));
	const rgbd = await import('./rgbd-decode-Bu8xsbFX.esm.js');
	const specularCube = rgbd.uploadCubemapRGBD(engine, faceImages, width, mipCount);
	for (const image of faceImages) image.close();
	const brdfImage = await brdfPromise;
	const brdfLut = rgbd.decodeBrdfPng(engine, brdfImage);
	brdfImage.close();
	return assembleEnvironmentTextures(specularCube, brdfLut, irradianceSH, .8, engine, sphericalHarmonics);
}
/**
* Refetch a recovery source, rejecting a non-OK status before the body is parsed.
*
* Recovery runs long after the initial load, so an asset that has since gone missing would
* otherwise surface as a decode failure ("Invalid .env file: bad magic" for an SPA HTML fallback)
* that names neither the URL nor the status.
*/
async function fetchRecoverySource(url) {
	const response = await fetch(url);
	if (!response.ok) ThrowLiteError(221, url, response.status, response.statusText);
	return response.arrayBuffer();
}

export { rebuildSceneEnvironment };
//# sourceMappingURL=environment-recovery-Cj-yVJPF.esm.js.map
