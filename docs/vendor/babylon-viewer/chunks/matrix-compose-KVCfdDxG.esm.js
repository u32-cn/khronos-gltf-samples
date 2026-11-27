import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { av as fgMatrixCompose } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/matrix-compose.ts
var matrixComposeDef = {
	type: FgBlockType.MatrixCompose,
	build: () => ({
		dataIn: [
			sockIn("position", FgType.Vector3),
			sockIn("rotationQuaternion", FgType.Quaternion),
			sockIn("scaling", FgType.Vector3)
		],
		dataOut: [sockOut("value", FgType.Matrix)]
	}),
	updateOutputs(block, ctx, env) {
		const pos = getDataValue(ctx, env, block, "position");
		const quat = getDataValue(ctx, env, block, "rotationQuaternion");
		const scale = getDataValue(ctx, env, block, "scaling");
		setDataValue(ctx, block, "value", fgMatrixCompose(pos, quat, scale));
	}
};

export { matrixComposeDef };
//# sourceMappingURL=matrix-compose-KVCfdDxG.esm.js.map
