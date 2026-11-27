import { F as FgBlockType, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut } from './sockets-BuGOnd3X.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/data/constant.ts
var constantDef = {
	type: FgBlockType.Constant,
	build: () => ({ dataOut: [sockOut("value", FgType.Any)] }),
	updateOutputs(block, ctx) {
		setDataValue(ctx, block, "value", block.config?.value ?? void 0);
	}
};

export { constantDef };
//# sourceMappingURL=constant-D815LTeD.esm.js.map
