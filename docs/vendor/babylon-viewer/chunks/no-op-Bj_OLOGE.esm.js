import { F as FgBlockType, s as setDataValue, d as defaultForType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { s as sigIn, a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/no-op.ts
var noOpDef = {
	type: FgBlockType.NoOp,
	build(config) {
		const inputs = config?.inputs ?? [];
		const outputs = config?.outputs ?? [];
		const signalInputs = config?.signalInputs ?? ["in"];
		return {
			dataIn: inputs.map(({ name, type }) => sockIn(name, type)),
			dataOut: outputs.map(({ name, type }) => sockOut(name, type)),
			signalIn: signalInputs.map(sigIn)
		};
	},
	updateOutputs(block, ctx) {
		for (const output of block.dataOut) {
			const configured = (block.config?.outputs)?.find((socket) => socket.name === output.name);
			setDataValue(ctx, block, output.name, configured?.defaultValue ?? defaultForType(output.type));
		}
	}
};

export { noOpDef };
//# sourceMappingURL=no-op-Bj_OLOGE.esm.js.map
