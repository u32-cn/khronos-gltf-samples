import { GLTFLoader } from './glTFLoader.pure-CbW6YTps.esm.js';
import { j as Color3 } from './index-YUUNvd9r.esm.js';
import './freeCamera.pure-t66qCff1.esm.js';
import './bone.pure-CkWf_7ju.esm.js';
import './skeleton-DmHvnl0F.esm.js';
import './rawTexture-hRB6wR5x.esm.js';
import './morphTargetManager-BLBLWRP4.esm.js';
import './assetContainer-BBHKW-x9.esm.js';
import './instancedMesh.pure-D9OT_5rh.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

const NAME = "KHR_materials_fuzz";
/**
 * [Specification](https://github.com/KhronosGroup/glTF/blob/9734e44accd0dfb986ec5f376117aa00192745fe/extensions/2.0/Khronos/KHR_materials_fuzz/README.md)
 * @experimental
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
class KHR_materials_fuzz {
    /**
     * @internal
     */
    constructor(loader) {
        /**
         * The name of this extension.
         */
        this.name = NAME;
        /**
         * Defines a number that determines the order the extensions are applied.
         */
        this.order = 190;
        this._loader = loader;
        this.enabled = this._loader.isExtensionUsed(NAME);
    }
    /** @internal */
    dispose() {
        this._loader = null;
    }
    /**
     * @internal
     */
    // eslint-disable-next-line no-restricted-syntax
    loadMaterialPropertiesAsync(context, material, babylonMaterial) {
        return GLTFLoader.LoadExtensionAsync(context, material, this.name, async (extensionContext, extension) => {
            const promises = new Array();
            promises.push(this._loader.loadMaterialPropertiesAsync(context, material, babylonMaterial));
            promises.push(this._loadFuzzPropertiesAsync(extensionContext, extension, babylonMaterial));
            // eslint-disable-next-line github/no-then
            return await Promise.all(promises).then(() => { });
        });
    }
    // eslint-disable-next-line @typescript-eslint/promise-function-async, no-restricted-syntax
    _loadFuzzPropertiesAsync(context, properties, babylonMaterial) {
        const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
        const promises = new Array();
        adapter.configureFuzz();
        // Set non-texture properties immediately
        adapter.fuzzWeight = properties.fuzzFactor !== undefined ? properties.fuzzFactor : 0.0;
        adapter.fuzzColor = properties.fuzzColorFactor !== undefined ? Color3.FromArray(properties.fuzzColorFactor) : Color3.White();
        adapter.fuzzRoughness = properties.fuzzRoughnessFactor !== undefined ? properties.fuzzRoughnessFactor : 0.5;
        // Load textures
        if (properties.fuzzTexture) {
            promises.push(this._loader.loadTextureInfoAsync(`${context}/fuzzTexture`, properties.fuzzTexture, (texture) => {
                texture.name = `${babylonMaterial.name} (Fuzz)`;
                adapter.fuzzWeightTexture = texture;
            }));
        }
        if (properties.fuzzColorTexture) {
            promises.push(this._loader.loadTextureInfoAsync(`${context}/fuzzColorTexture`, properties.fuzzColorTexture, (texture) => {
                texture.name = `${babylonMaterial.name} (Fuzz Color)`;
                adapter.fuzzColorTexture = texture;
            }));
        }
        if (properties.fuzzRoughnessTexture) {
            properties.fuzzRoughnessTexture.nonColorData = true;
            promises.push(this._loader.loadTextureInfoAsync(`${context}/fuzzRoughnessTexture`, properties.fuzzRoughnessTexture, (texture) => {
                texture.name = `${babylonMaterial.name} (Fuzz Roughness)`;
                adapter.fuzzRoughnessTexture = texture;
            }));
        }
        // eslint-disable-next-line github/no-then
        return Promise.all(promises).then(() => { });
    }
}

export { KHR_materials_fuzz };
//# sourceMappingURL=KHR_materials_fuzz.pure-B5tjpdT3.esm.js.map
