import { F as FgBlockType, h as getDataValue, b as activateSignal, c as FgType } from './gltf-feature-interactivity-ACQYWjMT.esm.js';
import { c as sigOut, s as sigIn, b as sockIn } from './sockets-BuGOnd3X.esm.js';
import { a as resolveBlockPointer, p as pointerTypesCompatible } from './pointer-template-BWOU9_Fu.esm.js';
import { s as setEditorProperty } from './editor-property-p8AiPRT4.esm.js';
import './index-1Hw1A2RQ.esm.js';
import './animation-pointer-BKAkI3MK.esm.js';
import './visibility-DfGk9E-0.esm.js';
import './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/flow-graph/blocks/data/set-property.ts
var setPropertyDef = {
	type: FgBlockType.SetProperty,
	build: (config) => ({
		dataIn: [sockIn("value", config?.type ?? FgType.Any), ...config?.editorPropertyAccess === true ? [sockIn("object", FgType.Any), sockIn("propertyName", FgType.String)] : (config?.pointerSegments ?? []).map((name) => sockIn(name, FgType.Any))],
		signalIn: [sigIn("in")],
		signalOut: [sigOut("out"), sigOut("error")]
	}),
	execute(block, ctx, env) {
		if (block.config?.editorPropertyAccess === true) {
			const success = setEditorProperty(getDataValue(ctx, env, block, "object"), getDataValue(ctx, env, block, "propertyName"), getDataValue(ctx, env, block, "value"));
			activateSignal(ctx, env, block, success ? "out" : "error");
			return;
		}
		const resolved = resolveBlockPointer(block, ctx, env);
		if (resolved?.accessor.set && pointerTypesCompatible(block.config?.type, resolved.accessor.type)) {
			for (const task of ctx.pending) if (task.state.targetKey === `pointer:${resolved.pointer}`) task.canceled = true;
			resolved.accessor.set(getDataValue(ctx, env, block, "value"));
			activateSignal(ctx, env, block, "out");
		} else activateSignal(ctx, env, block, "error");
	}
};

export { setPropertyDef };
//# sourceMappingURL=set-property-f-Nt1g1X.esm.js.map
