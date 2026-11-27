import { F as FgBlockType, h as getDataValue, s as setDataValue, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { a as sockOut, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { aw as fgMatrixDecompose } from './fg-math-B-UPJsDo.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/math/matrix-decompose.ts
var matrixDecomposeDef = {
	type: FgBlockType.MatrixDecompose,
	build: () => ({
		dataIn: [sockIn("input", FgType.Matrix)],
		dataOut: [
			sockOut("position", FgType.Vector3),
			sockOut("rotationQuaternion", FgType.Quaternion),
			sockOut("scaling", FgType.Vector3),
			sockOut("isValid", FgType.Boolean)
		]
	}),
	updateOutputs(block, ctx, env) {
		const { position, rotationQuaternion, scaling, isValid } = fgMatrixDecompose(getDataValue(ctx, env, block, "input"));
		setDataValue(ctx, block, "position", position);
		setDataValue(ctx, block, "rotationQuaternion", rotationQuaternion);
		setDataValue(ctx, block, "scaling", scaling);
		setDataValue(ctx, block, "isValid", isValid);
	}
};

export { matrixDecomposeDef };
//# sourceMappingURL=matrix-decompose-C5J8WvqP.esm.js.map
