import { c as FlowGraphExecutionBlockWithOutSignal } from './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import { R as RichTypeAny, e as RichTypeVector3 } from './declarationMapper-CAhxt6ij.esm.js';
import { f as RegisterClass } from './index-YUUNvd9r.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * A block that applies a force to a physics body at a given location.
 */
class FlowGraphApplyForceBlock extends FlowGraphExecutionBlockWithOutSignal {
    /**
     * Constructs a new FlowGraphApplyForceBlock.
     * @param config - optional configuration for the block
     */
    constructor(config) {
        super(config);
        this.body = this.registerDataInput("body", RichTypeAny);
        this.force = this.registerDataInput("force", RichTypeVector3);
        this.location = this.registerDataInput("location", RichTypeVector3);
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
        const forceVec = this.force.getValue(context);
        const locationVec = this.location.getValue(context);
        physicsBody.applyForce(forceVec, locationVec);
        this.out._activateSignal(context);
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphApplyForceBlock" /* FlowGraphBlockNames.PhysicsApplyForce */;
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphApplyForceBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphApplyForceBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphApplyForceBlock" /* FlowGraphBlockNames.PhysicsApplyForce */, FlowGraphApplyForceBlock);
}

export { FlowGraphApplyForceBlock, RegisterFlowGraphApplyForceBlock };
//# sourceMappingURL=flowGraphApplyForceBlock.pure-DnQipgDt.esm.js.map
