import { T as ThrowLiteError } from './index-1Hw1A2RQ.esm.js';

// src/shadow/csm-receiver-registry.ts
var _pbrFactory = null;
/** Get the registered PBR-material CSM receiver fragment factory, or `null` if no CSM generator was created. */
function getCsmPbrReceiverFactory() {
	return _pbrFactory;
}

// src/shadow/material-shadow-bindings.ts
/** @internal Loaded with receiver fragments, never by ordinary material builders. */
function createMaterialShadowBindings(engine, lights) {
	const cache = /* @__PURE__ */ new WeakMap();
	return (layout) => {
		let binding = cache.get(layout);
		if (!binding) {
			const entries = [];
			for (const { gen } of lights) entries.push({
				binding: entries.length,
				resource: gen._depthTexture.createView()
			}, {
				binding: entries.length + 1,
				resource: gen._depthSampler
			}, {
				binding: entries.length + 2,
				resource: { buffer: gen._shadowUBO }
			});
			binding = engine._device.createBindGroup({
				layout,
				entries
			});
			cache.set(layout, binding);
		}
		return binding;
	};
}

// src/material/pbr/fragments/pbr-shadow-fragment.ts
/** @internal Prepare a scene-local synchronous PBR receiver factory. */
async function preparePbrShadowFragment(shadowLights) {
	if (shadowLights.some((slot) => slot.shadowType === "csm")) return createPbrShadowFragment;
	const createFallback = await (await import('./shadow-fragment-builder-DceUtsCk.esm.js')).loadShadowFragmentFactory(shadowLights);
	return (slots) => toPbrShadowFragment(createFallback("pbr-shadow", slots));
}
/**
* Create a per-light PBR shadow fragment.
* Each shadow-casting light gets its own varying, bindings, and sampling code.
* The shadow factor for each light is stored in shadowFactors[lightIndex].
*
* If any slot is a cascaded-shadow (`"csm"`) light, the cascaded receiver factory
* registered by the CSM generator is used (it already emits into slot `AS`).
* Otherwise the prepared ESM/PCF factory is used and its `AD` slot is remapped to `AS`.
*/
function createPbrShadowFragment(shadowLights = [{
	lightIndex: 0,
	shadowType: "esm"
}], createFallback) {
	const csmSlots = shadowLights.filter((sl) => sl.shadowType === "csm");
	if (csmSlots.length > 0) return getCsmPbrReceiverFactory()(csmSlots.map((s) => ({ lightIndex: s.lightIndex })));
	if (!createFallback) ThrowLiteError(522);
	return toPbrShadowFragment(createFallback("pbr-shadow", shadowLights));
}
function toPbrShadowFragment(fragment) {
	const shadowCode = fragment._fragmentSlots?.AD;
	return {
		...fragment,
		_fragmentSlots: shadowCode ? { AS: shadowCode } : void 0
	};
}

export { createMaterialShadowBindings, createPbrShadowFragment, preparePbrShadowFragment };
//# sourceMappingURL=pbr-shadow-fragment-DiRep1jX.esm.js.map
