import { F as FgBlockType, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/data/get-variable.ts
var getVariableDef = {
	type: FgBlockType.GetVariable,
	build: () => ({ dataOut: [sockOut("value", FgType.Any)] }),
	updateOutputs(block, ctx) {
		const name = block.config?.variable;
		setDataValue(ctx, block, "value", ctx.userVariables[name]);
	}
};

export { getVariableDef };
//# sourceMappingURL=get-variable-DZYDTXFg.esm.js.map
