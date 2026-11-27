import { c as FlowGraphExecutionBlockWithOutSignal } from './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import { R as RichTypeAny, e as RichTypeVector3 } from './declarationMapper-CAhxt6ij.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * A block that sets the linear velocity of a physics body.
 */
class FlowGraphSetLinearVelocityBlock extends FlowGraphExecutionBlockWithOutSignal {
    /**
     * Constructs a new FlowGraphSetLinearVelocityBlock.
     * @param config - optional configuration for the block
     */
    constructor(config) {
        super(config);
        this.body = this.registerDataInput("body", RichTypeAny);
        this.velocity = this.registerDataInput("velocity", RichTypeVector3);
    }
    /**
     * @internal
     */
    _execute(context, _callingSignal) {
        const physicsBody = this.body.getValue(context);
        if (!physicsBody) {
            this._reportError(context, "No physics body provided");
            this.out._activateSignal(context);
            return;
        }
        physicsBody.setLinearVelocity(this.velocity.getValue(context));
        this.out._activateSignal(context);
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphSetLinearVelocityBlock" /* FlowGraphBlockNames.PhysicsSetLinearVelocity */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphSetLinearVelocityBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphSetLinearVelocityBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphSetLinearVelocityBlock" /* FlowGraphBlockNames.PhysicsSetLinearVelocity */, FlowGraphSetLinearVelocityBlock);
}

export { FlowGraphSetLinearVelocityBlock, RegisterFlowGraphSetLinearVelocityBlock };
//# sourceMappingURL=flowGraphSetLinearVelocityBlock.pure-CVZf-iC8.esm.js.map
