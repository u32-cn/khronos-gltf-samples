import { f as RichTypeBoolean, R as RichTypeAny } from './declarationMapper-CAhxt6ij.esm.js';
import { F as FlowGraphCachedOperationBlock } from './flowGraphCachedOperationBlock-hV8p-Mox.esm.js';
import { R as ResolveFlowGraphSound } from './flowGraphSoundAssets-Bd_qoQ6b.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';
import './KHR_interactivity.pure-zMWb0AAZ.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * A data block that checks whether an Audio V2 sound is currently playing.
 */
class FlowGraphIsSoundPlayingBlock extends FlowGraphCachedOperationBlock {
    /**
     * Constructs a new FlowGraphIsSoundPlayingBlock.
     * @param config - optional configuration for the block
     */
    constructor(config) {
        super(RichTypeBoolean, config);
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
        return soundValue.state === 3 /* SoundState.Started */ || soundValue.state === 2 /* SoundState.Starting */;
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphIsSoundPlayingBlock" /* FlowGraphBlockNames.AudioIsSoundPlaying */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphIsSoundPlayingBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphIsSoundPlayingBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphIsSoundPlayingBlock" /* FlowGraphBlockNames.AudioIsSoundPlaying */, FlowGraphIsSoundPlayingBlock);
}

export { FlowGraphIsSoundPlayingBlock, RegisterFlowGraphIsSoundPlayingBlock };
//# sourceMappingURL=flowGraphIsSoundPlayingBlock.pure-B21SDLQC.esm.js.map
