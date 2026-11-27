import { F as FlowGraphBlock } from './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import { R as RichTypeAny, k as RichTypeFlowGraphInteger } from './declarationMapper-CAhxt6ij.esm.js';
import { F as FlowGraphInteger } from './objectModelMapping-Cebpxk0j.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * This block takes an object as input and an array and returns the index of the object in the array.
 */
class FlowGraphIndexOfBlock extends FlowGraphBlock {
    /**
     * Construct a FlowGraphIndexOfBlock.
     * @param config construction parameters
     */
    constructor(config) {
        super(config);
        this.config = config;
        this.object = this.registerDataInput("object", RichTypeAny);
        this.array = this.registerDataInput("array", RichTypeAny);
        this.index = this.registerDataOutput("index", RichTypeFlowGraphInteger, new FlowGraphInteger(-1));
    }
    /**
     * @internal
     */
    _updateOutputs(context) {
        const object = this.object.getValue(context);
        const array = this.array.getValue(context);
        if (array) {
            this.index.setValue(new FlowGraphInteger(array.indexOf(object)), context);
        }
    }
    /**
     * Serializes this block
     * @param serializationObject the object to serialize to
     */
    serialize(serializationObject) {
        super.serialize(serializationObject);
    }
    getClassName() {
        return "FlowGraphIndexOfBlock" /* FlowGraphBlockNames.IndexOf */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphIndexOfBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphIndexOfBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphIndexOfBlock" /* FlowGraphBlockNames.IndexOf */, FlowGraphIndexOfBlock);
}

export { FlowGraphIndexOfBlock, RegisterFlowGraphIndexOfBlock };
//# sourceMappingURL=flowGraphIndexOfBlock.pure-8i1RDLG9.esm.js.map
