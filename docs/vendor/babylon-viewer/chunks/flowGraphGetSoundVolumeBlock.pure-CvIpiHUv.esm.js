import { d as RichTypeNumber, R as RichTypeAny } from './declarationMapper-CAhxt6ij.esm.js';
import { F as FlowGraphCachedOperationBlock } from './flowGraphCachedOperationBlock-hV8p-Mox.esm.js';
import { R as ResolveFlowGraphSound } from './flowGraphSoundAssets-Bd_qoQ6b.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';
import './KHR_interactivity.pure-zMWb0AAZ.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * A data block that reads the current volume of an Audio V2 sound.
 */
class FlowGraphGetSoundVolumeBlock extends FlowGraphCachedOperationBlock {
    /**
     * Constructs a new FlowGraphGetSoundVolumeBlock.
     * @param config - optional configuration for the block
     */
    constructor(config) {
        super(RichTypeNumber, config);
        this.sound = this.registerDataInput("sound", RichTypeAny);
    }
    /**
     * @internal
     */
    _doOperation(context) {
        const soundValue = ResolveFlowGraphSound(context, this.sound.getValue(context));
        if (!soundValue) {
            return undefined;
        }
        return soundValue.volume;
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphGetSoundVolumeBlock" /* FlowGraphBlockNames.AudioGetVolume */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphGetSoundVolumeBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphGetSoundVolumeBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphGetSoundVolumeBlock" /* FlowGraphBlockNames.AudioGetVolume */, FlowGraphGetSoundVolumeBlock);
}

export { FlowGraphGetSoundVolumeBlock, RegisterFlowGraphGetSoundVolumeBlock };
//# sourceMappingURL=flowGraphGetSoundVolumeBlock.pure-CvIpiHUv.esm.js.map
