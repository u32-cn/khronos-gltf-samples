import { c as FlowGraphExecutionBlockWithOutSignal } from './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import { R as RichTypeAny } from './declarationMapper-CAhxt6ij.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * Block that pauses a running animation
 */
class FlowGraphPauseAnimationBlock extends FlowGraphExecutionBlockWithOutSignal {
    constructor(config) {
        super(config);
        this.animationToPause = this.registerDataInput("animationToPause", RichTypeAny);
    }
    _execute(context) {
        const animationToPauseValue = this.animationToPause.getValue(context);
        animationToPauseValue.pause();
        this.out._activateSignal(context);
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphPauseAnimationBlock" /* FlowGraphBlockNames.PauseAnimation */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphPauseAnimationBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphPauseAnimationBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphPauseAnimationBlock" /* FlowGraphBlockNames.PauseAnimation */, FlowGraphPauseAnimationBlock);
}

export { FlowGraphPauseAnimationBlock, RegisterFlowGraphPauseAnimationBlock };
//# sourceMappingURL=flowGraphPauseAnimationBlock.pure-GpaQsq-5.esm.js.map
