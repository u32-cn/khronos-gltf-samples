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

const NAME = "KHR_materials_scatter";
/**
 * [Proposed Specification](https://github.com/KhronosGroup/glTF/pull/2579)
 * !!! Experimental Extension Subject to Changes !!!
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
class KHR_materials_scatter {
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
        this.order = 172;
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
            promises.push(this._loadScatterPropertiesAsync(extensionContext, material, babylonMaterial, extension));
            return await Promise.all(promises).then(() => { });
        });
    }
    // eslint-disable-next-line no-restricted-syntax, @typescript-eslint/promise-function-async
    _loadScatterPropertiesAsync(context, material, babylonMaterial, extension) {
        const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
        const scatterStrength = extension.scatterStrengthFactor ?? 0;
        const multiscatterColor = extension.multiscatterColorFactor !== undefined ? Color3.FromArray(extension.multiscatterColorFactor) : Color3.White();
        const scatterAnisotropy = extension.scatterAnisotropy ?? 0;
        // Capture the mode once so the deferred texture callbacks stage into the same properties.
        const thinWalled = adapter.geometryThinWalled;
        if (thinWalled) {
            // Stage scatter strength explicitly; finalizeAsync will convert it (with the transmission
            // weight) to final transmission_weight and subsurface_weight once all textures are loaded.
            adapter.configureSubsurface();
            adapter.thinWalledScatterStrengthFactor = scatterStrength;
            adapter.subsurfaceColor = multiscatterColor;
            adapter.subsurfaceScatterAnisotropy = scatterAnisotropy;
        }
        else {
            // Stage multiscatter color in transmissionScatter/Texture; finalizeAsync will convert to proper
            // transmission_scatter once all textures are loaded.
            adapter.transmissionScatter = multiscatterColor;
            adapter.volumetricScatterStrengthFactor = scatterStrength;
            adapter.transmissionScatterAnisotropy = scatterAnisotropy;
        }
        const promises = new Array();
        if (extension.multiscatterColorTexture) {
            promises.push(this._loader.loadTextureInfoAsync(`${context}/multiscatterColorTexture`, extension.multiscatterColorTexture).then((texture) => {
                texture.name = `${babylonMaterial.name} (Multiscatter Color)`;
                if (thinWalled) {
                    adapter.subsurfaceColorTexture = texture;
                }
                else {
                    adapter.transmissionScatterTexture = texture;
                }
            }));
        }
        if (extension.scatterStrengthTexture) {
            promises.push(this._loader.loadTextureInfoAsync(`${context}/scatterStrengthTexture`, extension.scatterStrengthTexture).then((texture) => {
                texture.name = `${babylonMaterial.name} (Scatter Strength)`;
                if (thinWalled) {
                    adapter.thinWalledScatterStrengthTexture = texture;
                }
                else {
                    adapter.volumetricScatterStrengthTexture = texture;
                }
            }));
        }
        return Promise.all(promises).then(() => { });
    }
}

export { KHR_materials_scatter };
//# sourceMappingURL=KHR_materials_scatter.pure-EnvasuZC.esm.js.map
