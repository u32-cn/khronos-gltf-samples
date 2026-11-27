import { e as RichTypeVector3, R as RichTypeAny } from './declarationMapper-CAhxt6ij.esm.js';
import { F as FlowGraphCachedOperationBlock } from './flowGraphCachedOperationBlock-hV8p-Mox.esm.js';
import { h as Vector3, f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';
import './KHR_interactivity.pure-zMWb0AAZ.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * A data block that reads the linear velocity of a physics body.
 */
class FlowGraphGetLinearVelocityBlock extends FlowGraphCachedOperationBlock {
    /**
     * Constructs a new FlowGraphGetLinearVelocityBlock.
     * @param config - optional configuration for the block
     */
    constructor(config) {
        super(RichTypeVector3, config);
        this.body = this.registerDataInput("body", RichTypeAny);
    }
    /**
     * @internal
     */
    _doOperation(context) {
        const physicsBody = this.body.getValue(context);
        if (!physicsBody) {
            return undefined;
        }
        let result = context._getExecutionVariable(this, "_cachedVelocity", null);
        if (!result) {
            result = new Vector3();
            context._setExecutionVariable(this, "_cachedVelocity", result);
        }
        physicsBody.getLinearVelocityToRef(result);
        return result;
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphGetLinearVelocityBlock" /* FlowGraphBlockNames.PhysicsGetLinearVelocity */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphGetLinearVelocityBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphGetLinearVelocityBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphGetLinearVelocityBlock" /* FlowGraphBlockNames.PhysicsGetLinearVelocity */, FlowGraphGetLinearVelocityBlock);
}

export { FlowGraphGetLinearVelocityBlock, RegisterFlowGraphGetLinearVelocityBlock };
//# sourceMappingURL=flowGraphGetLinearVelocityBlock.pure-CdlzoitU.esm.js.map
