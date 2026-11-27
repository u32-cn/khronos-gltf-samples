import { R as RichTypeAny, d as RichTypeNumber } from './declarationMapper-CAhxt6ij.esm.js';
import { L as Logger, f as RegisterClass } from './index-YUUNvd9r.esm.js';
import { b as FlowGraphAsyncExecutionBlock } from './KHR_interactivity.pure-zMWb0AAZ.esm.js';
import './animatable.core-DGb6xn6K.esm.js';
import './bone.pure-CkWf_7ju.esm.js';
import { R as RemoveFlowGraphAnimationGroupObservers } from './flowGraphAnimationHelpers-DWEN7wde.esm.js';
import './objectModelMapping-Cebpxk0j.esm.js';
import './spotLight.pure-dtscQWby.esm.js';

/** This file must only contain pure code and pure imports */
/**
 * @experimental
 * Block that stops a running animation
 */
class FlowGraphStopAnimationBlock extends FlowGraphAsyncExecutionBlock {
    constructor(config) {
        super(config);
        this.animationGroup = this.registerDataInput("animationGroup", RichTypeAny);
        this.stopAtFrame = this.registerDataInput("stopAtFrame", RichTypeNumber, -1);
    }
    _preparePendingTasks(context) {
        const animationToStopValue = this.animationGroup.getValue(context);
        const stopAtFrame = this.stopAtFrame.getValue(context) ?? -1;
        // get the context variable
        const pendingStopAnimations = context._getGlobalContextVariable("pendingStopAnimations", []);
        if (this.config?.useVirtualStopAt) {
            const existing = pendingStopAnimations.find((entry) => entry.uniqueId === animationToStopValue.uniqueId && entry.useVirtualStopAt);
            if (existing) {
                if (existing.block !== this) {
                    context._removePendingBlock(existing.block);
                }
                existing.stopAtFrame = stopAtFrame;
                existing.block = this;
            }
            else {
                pendingStopAnimations.push({ uniqueId: animationToStopValue.uniqueId, stopAtFrame, block: this, useVirtualStopAt: true });
            }
        }
        else {
            pendingStopAnimations.push({ uniqueId: animationToStopValue.uniqueId, stopAtFrame, block: this, useVirtualStopAt: false });
        }
        // set the global context variable
        context._setGlobalContextVariable("pendingStopAnimations", pendingStopAnimations);
    }
    _cancelPendingTasks(context) {
        // remove the animation from the list
        const animationToStopValue = this.animationGroup.getValue(context);
        const pendingStopAnimations = context._getGlobalContextVariable("pendingStopAnimations", []);
        for (let i = 0; i < pendingStopAnimations.length; i++) {
            if (pendingStopAnimations[i].uniqueId === animationToStopValue.uniqueId && pendingStopAnimations[i].block === this) {
                pendingStopAnimations.splice(i, 1);
                // set the global context variable
                context._setGlobalContextVariable("pendingStopAnimations", pendingStopAnimations);
                break;
            }
        }
    }
    _execute(context) {
        const animationToStopValue = this.animationGroup.getValue(context);
        const stopTime = this.stopAtFrame.getValue(context) ?? -1;
        // check the values
        if (!animationToStopValue) {
            Logger.Warn("No animation group provided to stop.");
            return this._reportError(context, "No animation group provided to stop.");
        }
        if (isNaN(stopTime)) {
            return this._reportError(context, "Invalid stop time.");
        }
        const useVirtualStopAt = !!this.config?.useVirtualStopAt;
        const hasScheduledStop = useVirtualStopAt ? this.stopAtFrame.isConnected() || context._hasConnectionValue(this.stopAtFrame) : stopTime > 0;
        let activateDone = false;
        if (hasScheduledStop) {
            if (useVirtualStopAt && animationToStopValue.isValidVirtualStopFrame(stopTime) && animationToStopValue.isVirtualFrameReached(stopTime)) {
                this._stopAnimation(animationToStopValue, context, stopTime);
                activateDone = true;
            }
            else {
                this._startPendingTasks(context);
            }
        }
        else {
            this._stopAnimation(animationToStopValue, context);
        }
        // note that out will not be triggered in case of an error
        this.out._activateSignal(context);
        if (activateDone) {
            this.done._activateSignal(context);
        }
    }
    _executeOnTick(context) {
        const animationToStopValue = this.animationGroup.getValue(context);
        // check each frame if any animation should be stopped
        const pendingStopAnimations = context._getGlobalContextVariable("pendingStopAnimations", []);
        for (let i = 0; i < pendingStopAnimations.length; i++) {
            // compare the uniqueId to the animation to stop
            if (pendingStopAnimations[i].uniqueId === animationToStopValue.uniqueId && pendingStopAnimations[i].block === this) {
                const useVirtualStopAt = pendingStopAnimations[i].useVirtualStopAt;
                const shouldStop = useVirtualStopAt
                    ? animationToStopValue.isValidVirtualStopFrame(pendingStopAnimations[i].stopAtFrame) &&
                        animationToStopValue.isVirtualFrameReached(pendingStopAnimations[i].stopAtFrame)
                    : animationToStopValue.getCurrentFrame() >= pendingStopAnimations[i].stopAtFrame;
                if (shouldStop) {
                    // stop the animation
                    this._stopAnimation(animationToStopValue, context, useVirtualStopAt ? pendingStopAnimations[i].stopAtFrame : undefined);
                    // remove the animation from the list
                    pendingStopAnimations.splice(i, 1);
                    // set the global context variable
                    context._setGlobalContextVariable("pendingStopAnimations", pendingStopAnimations);
                    this.done._activateSignal(context);
                    context._removePendingBlock(this);
                    break;
                }
                else if (!animationToStopValue.isPlaying) {
                    pendingStopAnimations.splice(i, 1);
                    context._setGlobalContextVariable("pendingStopAnimations", pendingStopAnimations);
                    context._removePendingBlock(this);
                    break;
                }
            }
        }
    }
    /**
     * @returns class name of the block.
     */
    getClassName() {
        return "FlowGraphStopAnimationBlock" /* FlowGraphBlockNames.StopAnimation */;
    }
    _stopAnimation(animationGroup, context, virtualStopFrame) {
        const currentlyRunning = context._getGlobalContextVariable("currentlyRunningAnimationGroups", []);
        const index = currentlyRunning.indexOf(animationGroup.uniqueId);
        if (index !== -1) {
            const suppressAnimationEnd = this.config?.skipOnAnimationEnd !== false;
            const owner = suppressAnimationEnd ? RemoveFlowGraphAnimationGroupObservers(context, animationGroup) : undefined;
            owner?._cleanupAfterExternalStop(context, animationGroup);
            if (virtualStopFrame !== undefined) {
                animationGroup.setVirtualCurrentFrame(virtualStopFrame);
            }
            // Skip the animation-end observable so that stopping does not activate the originating
            // starting block's `done` flow. When an animation is
            // stopped (animation/stop or animation/stopAt) the previously associated `done` flows MUST NOT be
            // activated; only animation/stopAt's own `done` flow (fired from _executeOnTick) should run.
            if (suppressAnimationEnd) {
                animationGroup.stop(true);
            }
            else {
                animationGroup.stop();
            }
            const remainingIndex = currentlyRunning.indexOf(animationGroup.uniqueId);
            if (remainingIndex !== -1) {
                currentlyRunning.splice(remainingIndex, 1);
                context._setGlobalContextVariable("currentlyRunningAnimationGroups", currentlyRunning);
            }
        }
    }
}
let _Registered = false;
/**
 * Register side effects for flowGraphStopAnimationBlock.
 * Safe to call multiple times; only the first call has an effect.
 */
function RegisterFlowGraphStopAnimationBlock() {
    if (_Registered) {
        return;
    }
    _Registered = true;
    RegisterClass("FlowGraphStopAnimationBlock" /* FlowGraphBlockNames.StopAnimation */, FlowGraphStopAnimationBlock);
}

export { FlowGraphStopAnimationBlock, RegisterFlowGraphStopAnimationBlock };
//# sourceMappingURL=flowGraphStopAnimationBlock.pure-cJ2qKe5x.esm.js.map
