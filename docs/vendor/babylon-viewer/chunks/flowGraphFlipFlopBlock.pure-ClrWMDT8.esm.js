import { a as FlowGraphExecutionBlock } from './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import { f as RichTypeBoolean } from './declarationMapper-CAhxt6ij.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * This block flip flops between two outputs.
 */
class FlowGraphFlipFlopBlock extends FlowGraphExecutionBlock {
    constructor(config) {
        super(config);
        this.onOn = this._registerSignalOutput("onOn");
        this.onOff = this._registerSignalOutput("onOff");
        this.value = this.registerDataOutput("value", RichTypeBoolean);
    }
    _execute(context, _callingSignal) {
        let value = context._getExecutionVariable(this, "value", typeof this.config?.startValue === "boolean" ? !this.config.startValue : false);
        value = !value;
        context._setExecutionVariable(this, "value", value);
        this.value.setValue(value, context);
        if (value) {
            this.onOn._activateSignal(context);
        }
        else {
            this.onOff._activateSignal(context);
        }
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphFlipFlopBlock" /* FlowGraphBlockNames.FlipFlop */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphFlipFlopBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphFlipFlopBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphFlipFlopBlock" /* FlowGraphBlockNames.FlipFlop */, FlowGraphFlipFlopBlock);
}

export { FlowGraphFlipFlopBlock, RegisterFlowGraphFlipFlopBlock };
//# sourceMappingURL=flowGraphFlipFlopBlock.pure-ClrWMDT8.esm.js.map
