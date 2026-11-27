// src/loader-gltf/gltf-light-pointer-state.ts
var _lightsByJson = null;
function map() {
	return _lightsByJson ??= /* @__PURE__ */ new WeakMap();
}
function setGltfPunctualLight(json, lightIndex, light) {
	let lights = map().get(json);
	if (!lights) {
		lights = [];
		map().set(json, lights);
	}
	lights[lightIndex] = light;
}
function getGltfPunctualLight(json, lightIndex) {
	return json ? _lightsByJson?.get(json)?.[lightIndex] : void 0;
}

export { getGltfPunctualLight as g, setGltfPunctualLight as s };
//# sourceMappingURL=gltf-light-pointer-state-CCJOe-5w.esm.js.map
