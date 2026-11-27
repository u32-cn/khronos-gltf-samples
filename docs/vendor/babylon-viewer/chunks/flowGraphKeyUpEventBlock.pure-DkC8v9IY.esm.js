import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import { F as FlowGraphKeyboardEventBlock } from './flowGraphKeyboardEventBlock-B2VBUyaa.esm.js';
import './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';
import './declarationMapper-CAhxt6ij.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * A keyboard event block that fires when a key is released.
 * Inherits all inputs/outputs from {@link FlowGraphKeyboardEventBlock}.
 */
class FlowGraphKeyUpEventBlock extends FlowGraphKeyboardEventBlock {
    /**
     * Creates a new FlowGraphKeyUpEventBlock.
     * @param config optional configuration
     */
    constructor(config) {
        super(config);
        /** @internal */
        this.type = "KeyUp" /* FlowGraphEventType.KeyUp */;
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphKeyUpEventBlock" /* FlowGraphBlockNames.KeyUpEvent */;
    }
}
let _Registered = false;
/**
 * Registers the FlowGraphKeyUpEventBlock class.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphKeyUpEventBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphKeyUpEventBlock" /* FlowGraphBlockNames.KeyUpEvent */, FlowGraphKeyUpEventBlock);
}

export { FlowGraphKeyUpEventBlock, RegisterFlowGraphKeyUpEventBlock };
//# sourceMappingURL=flowGraphKeyUpEventBlock.pure-DkC8v9IY.esm.js.map
