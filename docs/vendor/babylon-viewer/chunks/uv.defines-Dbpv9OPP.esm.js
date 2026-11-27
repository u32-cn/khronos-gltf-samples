import { C as Constants } from './index-YUUNvd9r.esm.js';

/**
 * Configuration needed for prepass-capable materials
 */
class PrePassConfiguration {
    constructor() {
        /**
         * Previous world matrices of meshes carrying this material
         * Used for computing velocity
         */
        this.previousWorldMatrices = {};
        /**
         * Previous bones of meshes carrying this material
         * Used for computing velocity
         */
        this.previousBones = {};
    }
    /**
     * Add the required uniforms to the current list.
     * @param uniforms defines the current uniform list.
     */
    static AddUniforms(uniforms) {
        uniforms.push("previousWorld", "previousViewProjection", "mPreviousBones");
    }
    /**
     * Add the required samplers to the current list.
     * @param samplers defines the current sampler list.
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    static AddSamplers(samplers) {
        // pass
    }
    /**
     * Binds the material data.
     * @param effect defines the effect to update
     * @param scene defines the scene the material belongs to.
     * @param mesh The mesh
     * @param world World matrix of this mesh
     * @param isFrozen Is the material frozen
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    bindForSubMesh(effect, scene, mesh, world, isFrozen) {
        if (scene.prePassRenderer && scene.prePassRenderer.enabled && scene.prePassRenderer.currentRTisSceneRT) {
            if (scene.prePassRenderer.getIndex(Constants.PREPASS_VELOCITY_TEXTURE_TYPE) !== -1 ||
                scene.prePassRenderer.getIndex(Constants.PREPASS_VELOCITY_LINEAR_TEXTURE_TYPE) !== -1) {
                if (!this.previousWorldMatrices[mesh.uniqueId]) {
                    this.previousWorldMatrices[mesh.uniqueId] = world.clone();
                }
                // WGSL shaders read the camera's previous view-projection from the scene uniform buffer (Scene.finalizeSceneUbo)
                if (effect.shaderLanguage !== 1 /* ShaderLanguage.WGSL */) {
                    if (!this.previousViewProjection) {
                        this.previousViewProjection = scene.getTransformMatrix().clone();
                        this.currentViewProjection = scene.getTransformMatrix().clone();
                    }
                    const engine = scene.getEngine();
                    if (this.currentViewProjection.updateFlag !== scene.getTransformMatrix().updateFlag) {
                        // First update of the prepass configuration for this rendering pass
                        this._lastUpdateFrameId = engine.frameId;
                        this.previousViewProjection.copyFrom(this.currentViewProjection);
                        this.currentViewProjection.copyFrom(scene.getTransformMatrix());
                    }
                    else if (this._lastUpdateFrameId !== engine.frameId) {
                        // The scene transformation did not change from the previous frame (so no camera motion), we must update previousViewProjection accordingly
                        this._lastUpdateFrameId = engine.frameId;
                        this.previousViewProjection.copyFrom(this.currentViewProjection);
                    }
                    effect.setMatrix("previousViewProjection", this.previousViewProjection);
                }
                effect.setMatrix("previousWorld", this.previousWorldMatrices[mesh.uniqueId]);
                this.previousWorldMatrices[mesh.uniqueId] = world.clone();
            }
        }
    }
}

/**
 * Mixin to add UV defines to your material defines
 * @internal
 */
function UVDefinesMixin(base) {
    return class extends base {
        constructor() {
            super(...arguments);
            this.MAINUV1 = false;
            this.MAINUV2 = false;
            this.MAINUV3 = false;
            this.MAINUV4 = false;
            this.MAINUV5 = false;
            this.MAINUV6 = false;
            this.UV1 = false;
            this.UV2 = false;
            this.UV3 = false;
            this.UV4 = false;
            this.UV5 = false;
            this.UV6 = false;
        }
    };
}

export { PrePassConfiguration as P, UVDefinesMixin as U };
//# sourceMappingURL=uv.defines-Dbpv9OPP.esm.js.map
