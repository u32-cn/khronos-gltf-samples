import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import { f as RichTypeBoolean } from './declarationMapper-CAhxt6ij.esm.js';
import { F as FlowGraphKeyboardEventBlock } from './flowGraphKeyboardEventBlock-B2VBUyaa.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';
import './KHR_interactivity.pure-zMWb0AAZ.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * A keyboard event block that fires when a key is pressed down.
 * Extends {@link FlowGraphKeyboardEventBlock} with an `isRepeat` output
 * and an `ignoreRepeat` configuration option.
 */
class FlowGraphKeyDownEventBlock extends FlowGraphKeyboardEventBlock {
    /**
     * Creates a new FlowGraphKeyDownEventBlock.
     * @param config optional configuration
     */
    constructor(config) {
        super(config);
        /** @internal */
        this.type = "KeyDown" /* FlowGraphEventType.KeyDown */;
        this.isRepeat = this.registerDataOutput("isRepeat", RichTypeBoolean);
    }
    /** @internal */
    _executeEvent(context, keyboardInfo) {
        const repeat = keyboardInfo.event.repeat ?? false;
        // Skip auto-repeat events when configured to do so.
        if (repeat && this.config?.ignoreRepeat) {
            return true;
        }
        // Set the repeat output before delegating to the base class,
        // which calls _execute() and fires signals — downstream blocks
        // must see the correct value during that execution chain.
        this.isRepeat.setValue(repeat, context);
        // Delegate to the base class for key filtering, output population, and execution.
        return super._executeEvent(context, keyboardInfo);
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphKeyDownEventBlock" /* FlowGraphBlockNames.KeyDownEvent */;
    }
}
let _Registered = false;
/**
 * Registers the FlowGraphKeyDownEventBlock class.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphKeyDownEventBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphKeyDownEventBlock" /* FlowGraphBlockNames.KeyDownEvent */, FlowGraphKeyDownEventBlock);
}

export { FlowGraphKeyDownEventBlock, RegisterFlowGraphKeyDownEventBlock };
//# sourceMappingURL=flowGraphKeyDownEventBlock.pure-BrTK608J.esm.js.map
