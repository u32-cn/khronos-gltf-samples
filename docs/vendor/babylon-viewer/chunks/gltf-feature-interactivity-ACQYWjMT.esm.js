import { T as ThrowLiteError } from './index-1Hw1A2RQ.esm.js';
import { r as resolveAnimationPointer } from './animation-pointer-BKAkI3MK.esm.js';
import { _ as _registerAssetContainerSceneCleanup } from './gltf-scene-cleanup-VTrKSlQJ.esm.js';

// src/math/create-quat-from-rotation-mat4.ts
/** Build a unit quaternion from a 3×3 rotation basis (column-major element names:
*  m11/m21/m31 = column 0, m12/m22/m32 = column 1, m13/m23/m33 = column 2). Uses
*  Shepperd's trace method, byte-for-byte matching Babylon.js
*  `Quaternion.FromRotationMatrix`.
*  @internal */
function _quatFromRotationBasis(m11, m12, m13, m21, m22, m23, m31, m32, m33, out = {
	x: 0,
	y: 0,
	z: 0,
	w: 1
}) {
	const trace = m11 + m22 + m33;
	let s;
	if (trace > 0) {
		s = .5 / Math.sqrt(trace + 1);
		out.x = (m32 - m23) * s;
		out.y = (m13 - m31) * s;
		out.z = (m21 - m12) * s;
		out.w = .25 / s;
	} else if (m11 > m22 && m11 > m33) {
		s = 2 * Math.sqrt(1 + m11 - m22 - m33);
		out.x = .25 * s;
		out.y = (m12 + m21) / s;
		out.z = (m13 + m31) / s;
		out.w = (m32 - m23) / s;
	} else if (m22 > m33) {
		s = 2 * Math.sqrt(1 + m22 - m11 - m33);
		out.x = (m12 + m21) / s;
		out.y = .25 * s;
		out.z = (m23 + m32) / s;
		out.w = (m13 - m31) / s;
	} else {
		s = 2 * Math.sqrt(1 + m33 - m11 - m22);
		out.x = (m13 + m31) / s;
		out.y = (m23 + m32) / s;
		out.z = .25 * s;
		out.w = (m21 - m12) / s;
	}
	return out;
}
/**
* Build a unit quaternion from the rotation part of a column-major 4×4 matrix,
* matching Babylon.js `Quaternion.FromRotationMatrix`. The matrix's upper-left
* 3×3 must be a pure rotation (orthonormal, no scale).
* @param matrix - Column-major 4×4 rotation matrix.
* @returns A new `{ x, y, z, w }` quaternion.
*/
function createQuatFromRotationMat4(matrix) {
	return _quatFromRotationBasis(matrix[0], matrix[4], matrix[8], matrix[1], matrix[5], matrix[9], matrix[2], matrix[6], matrix[10]);
}

// src/flow-graph/block-type.ts
var FgBlockType = {
	NoOp: "NoOp",
	SceneStart: "SceneReadyEvent",
	SceneTick: "SceneTickEvent",
	OnSelect: "OnSelect",
	SendCustomEvent: "SendCustomEvent",
	ReceiveCustomEvent: "ReceiveCustomEvent",
	StopEventPropagation: "StopEventPropagation",
	Branch: "Branch",
	Sequence: "Sequence",
	Switch: "Switch",
	ForLoop: "ForLoop",
	WhileLoop: "WhileLoop",
	DoN: "DoN",
	MultiGate: "MultiGate",
	WaitAll: "WaitAll",
	Throttle: "Throttle",
	SetDelay: "SetDelay",
	CancelDelay: "CancelDelay",
	Constant: "Constant",
	Add: "Add",
	Subtract: "Subtract",
	Multiply: "Multiply",
	Divide: "Divide",
	Modulo: "Modulo",
	Min: "Min",
	Max: "Max",
	Power: "Power",
	Negation: "Negation",
	Abs: "Abs",
	Sign: "Sign",
	Floor: "Floor",
	Ceil: "Ceil",
	Round: "Round",
	Trunc: "Trunc",
	Fraction: "Fraction",
	Saturate: "Saturate",
	Clamp: "Clamp",
	Exponential: "Exponential",
	Log: "Log",
	Log2: "Log2",
	Log10: "Log10",
	SquareRoot: "SquareRoot",
	CubeRoot: "CubeRoot",
	DegToRad: "DegToRad",
	RadToDeg: "RadToDeg",
	Sin: "Sin",
	Cos: "Cos",
	Tan: "Tan",
	Asin: "Asin",
	Acos: "Acos",
	Atan: "Atan",
	Atan2: "Atan2",
	Sinh: "Sinh",
	Cosh: "Cosh",
	Tanh: "Tanh",
	Asinh: "Asinh",
	Acosh: "Acosh",
	Atanh: "Atanh",
	Equality: "Equality",
	LessThan: "LessThan",
	LessThanOrEqual: "LessThanOrEqual",
	GreaterThan: "GreaterThan",
	GreaterThanOrEqual: "GreaterThanOrEqual",
	IsNaN: "IsNaN",
	IsInfinity: "IsInfinity",
	E: "E",
	PI: "PI",
	Tau: "Tau",
	Inf: "Inf",
	NaN: "NaN",
	Random: "Random",
	Conditional: "Conditional",
	DataSwitch: "DataSwitch",
	BitwiseAnd: "BitwiseAnd",
	BitwiseOr: "BitwiseOr",
	BitwiseXor: "BitwiseXor",
	BitwiseNot: "BitwiseNot",
	BitwiseLeftShift: "BitwiseLeftShift",
	BitwiseRightShift: "BitwiseRightShift",
	LeadingZeros: "LeadingZeros",
	TrailingZeros: "TrailingZeros",
	OneBitsCounter: "OneBitsCounter",
	Length: "Length",
	Normalize: "Normalize",
	Dot: "Dot",
	Cross: "Cross",
	MathInterpolation: "MathInterpolation",
	MathSlerp: "MathSlerp",
	SmoothStep: "SmoothStep",
	RGBToOkLCh: "RGBToOkLCh",
	RGBFromOkLCh: "RGBFromOkLCh",
	VectorSlerp: "VectorSlerp",
	Rotate2D: "Rotate2D",
	Rotate3D: "Rotate3D",
	TransformVector: "TransformVector",
	CombineVector2: "CombineVector2",
	CombineVector3: "CombineVector3",
	CombineVector4: "CombineVector4",
	CombineMatrix2D: "CombineMatrix2D",
	CombineMatrix3D: "CombineMatrix3D",
	CombineMatrix: "CombineMatrix",
	ExtractVector2: "ExtractVector2",
	ExtractVector3: "ExtractVector3",
	ExtractVector4: "ExtractVector4",
	ExtractMatrix2D: "ExtractMatrix2D",
	ExtractMatrix3D: "ExtractMatrix3D",
	ExtractMatrix: "ExtractMatrix",
	Transpose: "Transpose",
	Determinant: "Determinant",
	InvertMatrix: "InvertMatrix",
	MatrixMultiplication: "MatrixMultiplication",
	MatrixCompose: "MatrixCompose",
	MatrixDecompose: "MatrixDecompose",
	Conjugate: "Conjugate",
	AngleBetween: "AngleBetween",
	QuaternionFromAxisAngle: "QuaternionFromAxisAngle",
	AxisAngleFromQuaternion: "AxisAngleFromQuaternion",
	QuaternionFromDirections: "QuaternionFromDirections",
	QuaternionFromUpForward: "QuaternionFromUpForward",
	QuaternionFromAngles: "QuaternionFromAngles",
	QuaternionMultiplication: "QuaternionMultiplication",
	BooleanToFloat: "BooleanToFloat",
	BooleanToInt: "BooleanToInt",
	FloatToBoolean: "FloatToBoolean",
	IntToBoolean: "IntToBoolean",
	IntToFloat: "IntToFloat",
	FloatToInt: "FloatToInt",
	GetProperty: "GetProperty",
	SetProperty: "SetProperty",
	GetVariable: "GetVariable",
	SetVariable: "SetVariable",
	ValueInterpolation: "ValueInterpolation",
	PlayAnimation: "PlayAnimation",
	StopAnimation: "StopAnimation",
	ConsoleLog: "ConsoleLog"
};

// src/flow-graph/block-registry.ts
function getBlockDef(type) {
	switch (type) {
		case FgBlockType.NoOp: return async () => (await import('./no-op-Bj_OLOGE.esm.js')).noOpDef;
		case FgBlockType.SceneStart: return async () => (await import('./scene-start-MkvvGlLf.esm.js')).sceneStartDef;
		case FgBlockType.SceneTick: return async () => (await import('./scene-tick-YYci0UXH.esm.js')).sceneTickDef;
		case FgBlockType.OnSelect: return async () => (await import('./on-select-CnGhjIOE.esm.js')).onSelectDef;
		case FgBlockType.SendCustomEvent: return async () => (await import('./send-custom-event-fMaly-t6.esm.js')).sendCustomEventDef;
		case FgBlockType.ReceiveCustomEvent: return async () => (await import('./receive-custom-event-Dy-GwBOC.esm.js')).receiveCustomEventDef;
		case FgBlockType.StopEventPropagation: return async () => (await import('./stop-event-propagation-CKjlwgI8.esm.js')).stopEventPropagationDef;
		case FgBlockType.Branch: return async () => (await import('./branch-C78moQeF.esm.js')).branchDef;
		case FgBlockType.Sequence: return async () => (await import('./sequence-B-hl8FV2.esm.js')).sequenceDef;
		case FgBlockType.Switch: return async () => (await import('./switch-trqGxFBA.esm.js')).switchDef;
		case FgBlockType.ForLoop: return async () => (await import('./for-loop-CZk7uCVW.esm.js')).forLoopDef;
		case FgBlockType.WhileLoop: return async () => (await import('./while-loop-iPPH07fy.esm.js')).whileLoopDef;
		case FgBlockType.DoN: return async () => (await import('./do-n-EzstClCd.esm.js')).doNDef;
		case FgBlockType.MultiGate: return async () => (await import('./multi-gate-BTSYNQ1t.esm.js')).multiGateDef;
		case FgBlockType.WaitAll: return async () => (await import('./wait-all-BDipAPrR.esm.js')).waitAllDef;
		case FgBlockType.Throttle: return async () => (await import('./throttle-B4Is2Qfa.esm.js')).throttleDef;
		case FgBlockType.SetDelay: return async () => (await import('./set-delay-Do6R8vbx.esm.js')).setDelayDef;
		case FgBlockType.CancelDelay: return async () => (await import('./cancel-delay-BpMAjRgH.esm.js')).cancelDelayDef;
		case FgBlockType.Add: return async () => (await import('./add-CT7OKRRw.esm.js')).addDef;
		case FgBlockType.Subtract: return async () => (await import('./subtract-CeKHeXtL.esm.js')).subtractDef;
		case FgBlockType.Multiply: return async () => (await import('./multiply-0YrotQxU.esm.js')).multiplyDef;
		case FgBlockType.Divide: return async () => (await import('./divide-CkAeDt6z.esm.js')).divideDef;
		case FgBlockType.Modulo: return async () => (await import('./modulo-sXUAVa3W.esm.js')).moduloDef;
		case FgBlockType.Abs: return async () => (await import('./abs-H3UMD5r2.esm.js')).absDef;
		case FgBlockType.Floor: return async () => (await import('./floor-DUBl-fW0.esm.js')).floorDef;
		case FgBlockType.LessThan: return async () => (await import('./less-than-BBcH_oH4.esm.js')).lessThanDef;
		case FgBlockType.Clamp: return async () => (await import('./clamp-cb7a9-5Q.esm.js')).clampDef;
		case FgBlockType.CombineVector2: return async () => (await import('./combine2-BWHN0U4w.esm.js')).combine2Def;
		case FgBlockType.ExtractVector2: return async () => (await import('./extract2-R795N2Lg.esm.js')).extract2Def;
		case FgBlockType.Negation: return async () => (await import('./negation-BzqsurEl.esm.js')).negationDef;
		case FgBlockType.Sign: return async () => (await import('./sign-coZuIywe.esm.js')).signDef;
		case FgBlockType.Ceil: return async () => (await import('./ceil-B6neYvQT.esm.js')).ceilDef;
		case FgBlockType.Round: return async () => (await import('./round-C54gkDIa.esm.js')).roundDef;
		case FgBlockType.Trunc: return async () => (await import('./trunc-CDjWXkky.esm.js')).truncDef;
		case FgBlockType.Fraction: return async () => (await import('./fraction-BuhUC0Vq.esm.js')).fractionDef;
		case FgBlockType.Saturate: return async () => (await import('./saturate-BkRM2EVH.esm.js')).saturateDef;
		case FgBlockType.SquareRoot: return async () => (await import('./square-root-Bg0_ZDm2.esm.js')).squareRootDef;
		case FgBlockType.CubeRoot: return async () => (await import('./cube-root-Bvhe_ccx.esm.js')).cubeRootDef;
		case FgBlockType.Exponential: return async () => (await import('./exponential-c0BczFxl.esm.js')).exponentialDef;
		case FgBlockType.Log: return async () => (await import('./log-DJdSviTB.esm.js')).logDef;
		case FgBlockType.Log2: return async () => (await import('./log2-Dwt4T2BT.esm.js')).log2Def;
		case FgBlockType.Log10: return async () => (await import('./log10-BnVvBurr.esm.js')).log10Def;
		case FgBlockType.DegToRad: return async () => (await import('./deg-to-rad-DZjEb9wq.esm.js')).degToRadDef;
		case FgBlockType.RadToDeg: return async () => (await import('./rad-to-deg-B24hy5Gx.esm.js')).radToDegDef;
		case FgBlockType.Sin: return async () => (await import('./sin-BNKWfin1.esm.js')).sinDef;
		case FgBlockType.Cos: return async () => (await import('./cos-p52nj8tX.esm.js')).cosDef;
		case FgBlockType.Tan: return async () => (await import('./tan-BgeUnAL9.esm.js')).tanDef;
		case FgBlockType.Asin: return async () => (await import('./asin-BvfZqZf9.esm.js')).asinDef;
		case FgBlockType.Acos: return async () => (await import('./acos-4zZozryI.esm.js')).acosDef;
		case FgBlockType.Atan: return async () => (await import('./atan-CDu3_O5T.esm.js')).atanDef;
		case FgBlockType.Sinh: return async () => (await import('./sinh-BBjDPjRp.esm.js')).sinhDef;
		case FgBlockType.Cosh: return async () => (await import('./cosh-Ds3PjsVd.esm.js')).coshDef;
		case FgBlockType.Tanh: return async () => (await import('./tanh-DvgStBVH.esm.js')).tanhDef;
		case FgBlockType.Asinh: return async () => (await import('./asinh-BYrfVBgI.esm.js')).asinhDef;
		case FgBlockType.Acosh: return async () => (await import('./acosh-Cx-8UCkn.esm.js')).acoshDef;
		case FgBlockType.Atanh: return async () => (await import('./atanh-CaS6hCFV.esm.js')).atanhDef;
		case FgBlockType.Min: return async () => (await import('./min-CxaIFMpj.esm.js')).minDef;
		case FgBlockType.Max: return async () => (await import('./max-rEI6gpLL.esm.js')).maxDef;
		case FgBlockType.Power: return async () => (await import('./power-bv0XiFCK.esm.js')).powerDef;
		case FgBlockType.Atan2: return async () => (await import('./atan2-BvEMQJ8W.esm.js')).atan2Def;
		case FgBlockType.Equality: return async () => (await import('./equality-Cv95YnSQ.esm.js')).equalityDef;
		case FgBlockType.LessThanOrEqual: return async () => (await import('./less-than-or-equal-DYj2VBhX.esm.js')).lessThanOrEqualDef;
		case FgBlockType.GreaterThan: return async () => (await import('./greater-than-BIQjGGco.esm.js')).greaterThanDef;
		case FgBlockType.GreaterThanOrEqual: return async () => (await import('./greater-than-or-equal-BVezr9VW.esm.js')).greaterThanOrEqualDef;
		case FgBlockType.IsNaN: return async () => (await import('./is-nan-DTQD-XpX.esm.js')).isNaNDef;
		case FgBlockType.IsInfinity: return async () => (await import('./is-infinity-Byo4y4pT.esm.js')).isInfinityDef;
		case FgBlockType.BitwiseAnd: return async () => (await import('./bitwise-and-QNv0Q1QH.esm.js')).bitwiseAndDef;
		case FgBlockType.BitwiseOr: return async () => (await import('./bitwise-or-BSf3dHbn.esm.js')).bitwiseOrDef;
		case FgBlockType.BitwiseXor: return async () => (await import('./bitwise-xor-Bbuc-at0.esm.js')).bitwiseXorDef;
		case FgBlockType.BitwiseNot: return async () => (await import('./bitwise-not-ChL2cXmI.esm.js')).bitwiseNotDef;
		case FgBlockType.BitwiseLeftShift: return async () => (await import('./bitwise-left-shift-DhtvfK6x.esm.js')).bitwiseLeftShiftDef;
		case FgBlockType.BitwiseRightShift: return async () => (await import('./bitwise-right-shift-4oXiMSH3.esm.js')).bitwiseRightShiftDef;
		case FgBlockType.LeadingZeros: return async () => (await import('./leading-zeros-BvabJNjL.esm.js')).leadingZerosDef;
		case FgBlockType.TrailingZeros: return async () => (await import('./trailing-zeros-D5hK_7AU.esm.js')).trailingZerosDef;
		case FgBlockType.OneBitsCounter: return async () => (await import('./one-bits-counter--7bjURFN.esm.js')).oneBitsCounterDef;
		case FgBlockType.Length: return async () => (await import('./length-GyGyEENk.esm.js')).lengthDef;
		case FgBlockType.Normalize: return async () => (await import('./normalize-XWmxUgVc.esm.js')).normalizeDef;
		case FgBlockType.Dot: return async () => (await import('./dot-B5BeCPkU.esm.js')).dotDef;
		case FgBlockType.Cross: return async () => (await import('./cross-B4k6xXxE.esm.js')).crossDef;
		case FgBlockType.Rotate2D: return async () => (await import('./rotate2d-CxR47XlF.esm.js')).rotate2DDef;
		case FgBlockType.Rotate3D: return async () => (await import('./rotate3d-crG7DD36.esm.js')).rotate3DDef;
		case FgBlockType.MathInterpolation: return async () => (await import('./mix-BYwFHykJ.esm.js')).mathInterpolationDef;
		case FgBlockType.MathSlerp: return async () => (await import('./quaternion-slerp-DySjilZS.esm.js')).mathSlerpDef;
		case FgBlockType.SmoothStep: return async () => (await import('./smooth-step-D9SfA3kf.esm.js')).smoothStepDef;
		case FgBlockType.RGBToOkLCh: return async () => (await import('./rgb-to-oklch-CEuJPw6D.esm.js')).rgbToOkLChDef;
		case FgBlockType.RGBFromOkLCh: return async () => (await import('./rgb-from-oklch-Bg1vtJxO.esm.js')).rgbFromOkLChDef;
		case FgBlockType.VectorSlerp: return async () => (await import('./vector-slerp-CK8kD9tZ.esm.js')).vectorSlerpDef;
		case FgBlockType.CombineVector3: return async () => (await import('./combine3-DfMCJrzv.esm.js')).combine3Def;
		case FgBlockType.CombineVector4: return async () => (await import('./combine4-BsRkfYyM.esm.js')).combine4Def;
		case FgBlockType.ExtractVector3: return async () => (await import('./extract3-BGhjcv3l.esm.js')).extract3Def;
		case FgBlockType.ExtractVector4: return async () => (await import('./extract4-D1h9AqoR.esm.js')).extract4Def;
		case FgBlockType.E: return async () => (await import('./constant-e-DhE97Sc8.esm.js')).eDef;
		case FgBlockType.PI: return async () => (await import('./constant-pi-Cxi44r3n.esm.js')).piDef;
		case FgBlockType.Tau: return async () => (await import('./constant-tau-DN9-jpCg.esm.js')).tauDef;
		case FgBlockType.Inf: return async () => (await import('./constant-inf-p-zKekSI.esm.js')).infDef;
		case FgBlockType.NaN: return async () => (await import('./constant-nan-3OMvTvRo.esm.js')).nanDef;
		case FgBlockType.Random: return async () => (await import('./random-D7InH0Pm.esm.js')).randomDef;
		case FgBlockType.Conditional: return async () => (await import('./conditional-CWufQPPc.esm.js')).conditionalDef;
		case FgBlockType.DataSwitch: return async () => (await import('./data-switch-DlEGYkxA.esm.js')).dataSwitchDef;
		case FgBlockType.TransformVector: return async () => (await import('./transform-vector-DYzuIo4v.esm.js')).transformVectorDef;
		case FgBlockType.CombineMatrix2D: return async () => (await import('./combine-matrix2d-Cv9Zf4PQ.esm.js')).combineMatrix2DDef;
		case FgBlockType.CombineMatrix3D: return async () => (await import('./combine-matrix3d-BHftxur9.esm.js')).combineMatrix3DDef;
		case FgBlockType.CombineMatrix: return async () => (await import('./combine-matrix-BsWgfweK.esm.js')).combineMatrixDef;
		case FgBlockType.ExtractMatrix2D: return async () => (await import('./extract-matrix2d-ZwtxywCW.esm.js')).extractMatrix2DDef;
		case FgBlockType.ExtractMatrix3D: return async () => (await import('./extract-matrix3d-9xso_IA3.esm.js')).extractMatrix3DDef;
		case FgBlockType.ExtractMatrix: return async () => (await import('./extract-matrix-SeqolXnZ.esm.js')).extractMatrixDef;
		case FgBlockType.Transpose: return async () => (await import('./transpose-BXeRhLsX.esm.js')).transposeDef;
		case FgBlockType.Determinant: return async () => (await import('./determinant-MXDrIhMp.esm.js')).determinantDef;
		case FgBlockType.InvertMatrix: return async () => (await import('./invert-matrix-BnXJ4ymt.esm.js')).invertMatrixDef;
		case FgBlockType.MatrixMultiplication: return async () => (await import('./matrix-multiplication-DdOqj60e.esm.js')).matrixMultiplicationDef;
		case FgBlockType.MatrixCompose: return async () => (await import('./matrix-compose-KVCfdDxG.esm.js')).matrixComposeDef;
		case FgBlockType.MatrixDecompose: return async () => (await import('./matrix-decompose-C5J8WvqP.esm.js')).matrixDecomposeDef;
		case FgBlockType.Conjugate: return async () => (await import('./quat-conjugate-COV_FK2J.esm.js')).quatConjugateDef;
		case FgBlockType.AngleBetween: return async () => (await import('./angle-between-a29WadOI.esm.js')).angleBetweenDef;
		case FgBlockType.QuaternionFromAxisAngle: return async () => (await import('./quaternion-from-axis-angle-ACa2LHvX.esm.js')).quaternionFromAxisAngleDef;
		case FgBlockType.AxisAngleFromQuaternion: return async () => (await import('./axis-angle-from-quaternion-BfS2LKti.esm.js')).axisAngleFromQuaternionDef;
		case FgBlockType.QuaternionFromDirections: return async () => (await import('./quaternion-from-directions-BvcoHDb9.esm.js')).quaternionFromDirectionsDef;
		case FgBlockType.QuaternionFromUpForward: return async () => (await import('./quaternion-from-up-forward-COQweMc1.esm.js')).quaternionFromUpForwardDef;
		case FgBlockType.QuaternionFromAngles: return async () => (await import('./quaternion-from-angles-BaB2yqvo.esm.js')).quaternionFromAnglesDef;
		case FgBlockType.QuaternionMultiplication: return async () => (await import('./quaternion-multiplication-CBZQnSON.esm.js')).quaternionMultiplicationDef;
		case FgBlockType.BooleanToFloat: return async () => (await import('./boolean-to-float-CQQiRxN9.esm.js')).booleanToFloatDef;
		case FgBlockType.BooleanToInt: return async () => (await import('./boolean-to-int-BiqOIDia.esm.js')).booleanToIntDef;
		case FgBlockType.FloatToBoolean: return async () => (await import('./float-to-boolean-CS8v6CaN.esm.js')).floatToBooleanDef;
		case FgBlockType.IntToBoolean: return async () => (await import('./int-to-boolean-Dxw-5Sa5.esm.js')).intToBooleanDef;
		case FgBlockType.IntToFloat: return async () => (await import('./int-to-float-DKNClxeV.esm.js')).intToFloatDef;
		case FgBlockType.FloatToInt: return async () => (await import('./float-to-int-B5rxEt-_.esm.js')).floatToIntDef;
		case FgBlockType.GetProperty: return async () => (await import('./get-property-C3WXZpL0.esm.js')).getPropertyDef;
		case FgBlockType.SetProperty: return async () => (await import('./set-property-f-Nt1g1X.esm.js')).setPropertyDef;
		case FgBlockType.GetVariable: return async () => (await import('./get-variable-DZYDTXFg.esm.js')).getVariableDef;
		case FgBlockType.SetVariable: return async () => (await import('./set-variable-Cfsjjexz.esm.js')).setVariableDef;
		case FgBlockType.Constant: return async () => (await import('./constant-D815LTeD.esm.js')).constantDef;
		case FgBlockType.PlayAnimation: return async () => (await import('./play-animation-fPHhOFwI.esm.js')).playAnimationDef;
		case FgBlockType.StopAnimation: return async () => (await import('./stop-animation-DlcOisSE.esm.js')).stopAnimationDef;
		case FgBlockType.ValueInterpolation: return async () => (await import('./value-interpolation-DpgkDFx0.esm.js')).valueInterpolationDef;
		case FgBlockType.ConsoleLog: return async () => (await import('./console-log-DY0Pjkzl.esm.js')).consoleLogDef;
		default: return null;
	}
}

// src/flow-graph/types.ts
/** Type tags.
*  String values intentionally match the glTF / BJS `flowGraphType` identifiers
*  so the declaration mapper can pass them through unchanged. */
var FgType = {
	Any: "any",
	Number: "number",
	Boolean: "boolean",
	String: "string",
	Integer: "FlowGraphInteger",
	Vector2: "Vector2",
	Vector3: "Vector3",
	Vector4: "Vector4",
	Quaternion: "Quaternion",
	Matrix: "Matrix",
	Matrix2D: "Matrix2D",
	Matrix3D: "Matrix3D",
	Color3: "Color3",
	Color4: "Color4",
	/** Opaque host reference. KHR uses canonical JSON Pointer strings; "" is null. */
	Reference: "ref"
};
/** Event channels an event block can subscribe to. */
var FgEventType = {
	/** Fired once when the graph starts (scene ready). */
	Start: "start",
	/** Fired every frame with `{ deltaMs, deltaTime }`. */
	Tick: "tick",
	/** Custom events sent between graphs; payload carries `eventName` + values. */
	CustomEvent: "customEvent",
	/** Pointer events forwarded by the picking/input layer. */
	Pointer: "pointer",
	/** Keyboard events forwarded by the input layer. */
	Key: "key"
};

// src/flow-graph/event-bus.ts
/** Create an empty event bus. (Allocation is inside the factory, never at
*  module scope, so the module stays tree-shakable.) */
function createFgEventBus() {
	return {
		_listeners: /* @__PURE__ */ new Map(),
		_dispatchStack: [],
		_queue: []
	};
}
/** Queue an event for delivery at the start of the next flow-graph tick. */
function queueFgEvent(bus, channel, payload) {
	bus._queue.push({
		channel,
		payload
	});
}
/** Deliver all events currently queued. Events queued by a handler are deferred
* to the following flush so dispatch cannot recurse indefinitely. */
function flushFgEvents(bus) {
	const queued = bus._queue.splice(0, bus._queue.length);
	for (const event of queued) pumpFgEvent(bus, event.channel, event.payload);
}
/** Subscribe `handler` to a channel. Returns an unsubscribe function.
*  Handlers fire in subscription order — callers control ordering by the order
*  in which they subscribe (see runtime init-priority). */
function subscribeFgEvent(bus, channel, handler, owner = bus) {
	let subscriptions = bus._listeners.get(channel);
	if (!subscriptions) {
		subscriptions = [];
		bus._listeners.set(channel, subscriptions);
	}
	const subscription = {
		handler,
		owner
	};
	subscriptions.push(subscription);
	return () => {
		const list = bus._listeners.get(channel);
		if (!list) return;
		const i = list.indexOf(subscription);
		if (i >= 0) list.splice(i, 1);
	};
}
/** Dispatch `payload` to every handler subscribed to `channel`. Iterates a
*  snapshot so a handler may safely (un)subscribe during dispatch. */
function pumpFgEvent(bus, channel, payload) {
	const subscriptions = bus._listeners.get(channel);
	if (!subscriptions || subscriptions.length === 0) return;
	const reference = typeof payload.event === "string" ? payload.event : `/extensions/KHR_interactivity/events/${String(payload.eventName ?? channel)}`;
	const handlersByOwner = /* @__PURE__ */ new Map();
	for (const { handler, owner } of subscriptions.slice()) {
		const handlers = handlersByOwner.get(owner);
		if (handlers) handlers.push(handler);
		else handlersByOwner.set(owner, [handler]);
	}
	for (const handlers of handlersByOwner.values()) pumpFgEventHandlers(bus, handlers, {
		...payload,
		event: reference
	});
}
/** Dispatch to an explicit handler set. Lifecycle events use this to keep
* stopImmediate scoped to one behavior graph even when graphs share a bus. */
function pumpFgEventHandlers(bus, handlers, payload) {
	const reference = typeof payload.event === "string" ? payload.event : `/extensions/KHR_interactivity/events/${String(payload.eventName ?? "")}`;
	const dispatch = {
		reference,
		stopImmediate: false,
		stopTransitive: false,
		allowTransitive: 0
	};
	bus._dispatchStack.push(dispatch);
	try {
		const eventPayload = {
			...payload,
			event: reference
		};
		for (const handler of handlers) {
			handler(eventPayload);
			if (dispatch.stopImmediate) break;
			dispatch.stopTransitive = false;
		}
	} finally {
		bus._dispatchStack.pop();
	}
}
/** Stop transitive signal propagation for the most recent matching in-flight
* event. `stopImmediate` additionally stops sibling event handlers. */
function stopFgEventPropagation(bus, reference, stopImmediate) {
	for (let i = bus._dispatchStack.length - 1; i >= 0; i--) {
		const dispatch = bus._dispatchStack[i];
		if (dispatch.reference === reference) {
			dispatch.stopTransitive = true;
			dispatch.stopImmediate ||= stopImmediate;
			return;
		}
	}
}
/** Whether the active event dispatch has requested that its signal cascade stop. */
function isFgEventTransitivePropagationStopped(bus) {
	const dispatch = bus._dispatchStack[bus._dispatchStack.length - 1];
	return dispatch ? dispatch.stopTransitive && dispatch.allowTransitive === 0 : false;
}
/** Run the stopPropagation block's own output cascade after propagation stops. */
function allowFgEventPropagation(bus, callback) {
	const dispatch = bus._dispatchStack[bus._dispatchStack.length - 1];
	if (!dispatch) {
		callback();
		return;
	}
	dispatch.allowTransitive++;
	try {
		callback();
	} finally {
		dispatch.allowTransitive--;
	}
}
/** Remove every listener from the bus. */
function clearFgEventBus(bus) {
	bus._listeners.clear();
	bus._queue.length = 0;
	bus._dispatchStack.length = 0;
}

// src/flow-graph/custom-types/fg-integer.ts
/** Construct an `FgInteger`, normalizing to a 32-bit signed integer. */
function fgInt(n) {
	return {
		value: n | 0,
		__fgInt: true
	};
}
/** Type guard for `FgInteger`. */
function isFgInt(v) {
	return typeof v === "object" && v !== null && v.__fgInt === true;
}

// src/flow-graph/custom-types/fg-matrix.ts
/** Construct an `FgMatrix2D` from 4 column-major elements (defaults to identity). */
function fgMatrix2D(elements) {
	const m = /* @__PURE__ */ new Float32Array(4);
	if (elements) m.set(elements);
	else {
		m[0] = 1;
		m[3] = 1;
	}
	return {
		m,
		__fgMat: 2
	};
}
/** Construct an `FgMatrix3D` from 9 column-major elements (defaults to identity). */
function fgMatrix3D(elements) {
	const m = /* @__PURE__ */ new Float32Array(9);
	if (elements) m.set(elements);
	else {
		m[0] = 1;
		m[4] = 1;
		m[8] = 1;
	}
	return {
		m,
		__fgMat: 3
	};
}
/** Type guard for `FgMatrix2D`. */
function isFgMatrix2D(v) {
	return typeof v === "object" && v !== null && v.__fgMat === 2;
}
/** Type guard for `FgMatrix3D`. */
function isFgMatrix3D(v) {
	return typeof v === "object" && v !== null && v.__fgMat === 3;
}

// src/flow-graph/rich-type.ts
/** Keyframe value categories an interpolation/animation block must distinguish.
*  Replaces BJS `RichType.animationType`; quaternion targets must use slerp. */
var FgAnimationValueType = {
	Float: 0,
	Vector2: 1,
	Vector3: 2,
	Vector4: 3,
	Quaternion: 4,
	Color3: 5,
	Color4: 6,
	Matrix: 7
};
/** The default value for a type. Constructs fresh values inside the function
*  (no shared module-level instances). Replaces `RichType.defaultValue`. */
function defaultForType(type) {
	switch (type) {
		case FgType.Number: return 0;
		case FgType.Integer: return fgInt(0);
		case FgType.Boolean: return false;
		case FgType.String:
		case FgType.Reference: return "";
		case FgType.Vector2: return {
			x: 0,
			y: 0
		};
		case FgType.Vector3: return {
			x: 0,
			y: 0,
			z: 0
		};
		case FgType.Vector4: return {
			x: 0,
			y: 0,
			z: 0,
			w: 0
		};
		case FgType.Quaternion: return {
			x: 0,
			y: 0,
			z: 0,
			w: 1
		};
		case FgType.Matrix: return new Float32Array([
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1
		]);
		case FgType.Matrix2D: return fgMatrix2D();
		case FgType.Matrix3D: return fgMatrix3D();
		case FgType.Color3: return {
			r: 0,
			g: 0,
			b: 0
		};
		case FgType.Color4: return {
			r: 0,
			g: 0,
			b: 0,
			a: 1
		};
		case FgType.Any:
		default: return null;
	}
}
/** Coerce `value` to `target`. Home of BJS's `typeTransformer`, including the
*  critical `Vector4`/`Matrix` → `Quaternion` and numeric↔integer conversions.
*  Invoked by `getDataValue` at the consumer boundary so block bodies stay
*  type-clean. Returns `value` unchanged when no conversion is needed/possible. */
function coerceValue(value, target) {
	if (value === null || value === void 0) return value;
	switch (target) {
		case FgType.Number:
			if (isFgInt(value)) return value.value;
			if (typeof value === "boolean") return value ? 1 : 0;
			return value;
		case FgType.Integer:
			if (typeof value === "number") return fgInt(value);
			if (typeof value === "boolean") return fgInt(value ? 1 : 0);
			return value;
		case FgType.Boolean:
			if (isFgInt(value)) return value.value !== 0;
			if (typeof value === "number") return value !== 0;
			return value;
		case FgType.Quaternion: return toQuaternion(value);
		default: return value;
	}
}
/** `Vector4` (x,y,z,w) and `Matrix` (rotation) both coerce to `Quaternion`.
*  glTF `useSlerp` targets force this so interpolation runs as slerp. */
function toQuaternion(value) {
	if (value && typeof value === "object" && "w" in value && "x" in value && "y" in value && "z" in value) {
		const v = value;
		return {
			x: v.x,
			y: v.y,
			z: v.z,
			w: v.w
		};
	}
	if (value instanceof Float32Array && value.length === 16) return createQuatFromRotationMat4(value);
	return value;
}
/** The animation value category for a type. Replaces `RichType.animationType`;
*  used by interpolation/animation blocks to pick the keyframe interpolation
*  (quaternion ⇒ slerp). */
function animationTypeForFgType(type) {
	switch (type) {
		case FgType.Vector2: return FgAnimationValueType.Vector2;
		case FgType.Vector3: return FgAnimationValueType.Vector3;
		case FgType.Vector4: return FgAnimationValueType.Vector4;
		case FgType.Quaternion: return FgAnimationValueType.Quaternion;
		case FgType.Color3: return FgAnimationValueType.Color3;
		case FgType.Color4: return FgAnimationValueType.Color4;
		case FgType.Matrix:
		case FgType.Matrix2D:
		case FgType.Matrix3D: return FgAnimationValueType.Matrix;
		default: return FgAnimationValueType.Float;
	}
}

// src/flow-graph/runtime.ts
/** PULL a data input: resolve the wired source, run its producer's
*  `updateOutputs` (every time — `connectionValues` is a transport slot, not a
*  validity cache), read the produced value, then coerce to the consumer type.
*  Falls back to the socket's literal default when unwired. */
function getDataValue(ctx, env, block, socket) {
	const input = block.dataIn.find((s) => s.name === socket);
	if (!input) return;
	let raw;
	if (input.source) {
		const producer = blockById(env.graph, input.source.blockId);
		if (producer) {
			const guardKey = `${producer.id}:resolving`;
			if (ctx.executionVariables[guardKey]) raw = input.defaultValue ?? defaultForType(input.type);
			else {
				const def = env.defs[producer.type];
				ctx.executionVariables[guardKey] = true;
				try {
					def?.updateOutputs?.(producer, ctx, env);
				} finally {
					ctx.executionVariables[guardKey] = false;
				}
				const slot = `${producer.id}:${input.source.socket}`;
				raw = slot in ctx.connectionValues ? ctx.connectionValues[slot] : input.defaultValue ?? defaultForType(input.type);
				if (input.source.scale !== void 0 && typeof raw === "number") raw *= input.source.scale;
			}
		} else raw = input.defaultValue ?? defaultForType(input.type);
	} else raw = input.defaultValue ?? defaultForType(input.type);
	return coerceValue(raw, input.type);
}
/** Write a data output into the transport slot (called from `updateOutputs`). */
function setDataValue(ctx, block, socket, value) {
	ctx.connectionValues[`${block.id}:${socket}`] = value;
}
/** Read a block-local execution variable, falling back to `def` when unset.
*  Replaces BJS `context._getExecutionVariable(this, key, def)`. */
function getExecVar(ctx, block, key, def) {
	const slot = `${block.id}:${key}`;
	return slot in ctx.executionVariables ? ctx.executionVariables[slot] : def;
}
/** Write a block-local execution variable.
*  Replaces BJS `context._setExecutionVariable(this, key, value)`. */
function setExecVar(ctx, block, key, value) {
	ctx.executionVariables[`${block.id}:${key}`] = value;
}
/** PUSH a signal: for each wired target of `socket`, dispatch into the target
*  block's `def.execute`, passing the target's incoming signal name. */
function activateSignal(ctx, env, block, socket) {
	const output = block.signalOut.find((s) => s.name === socket);
	if (!output || isFgEventTransitivePropagationStopped(env.events)) return;
	for (const target of output.targets) {
		const targetBlock = blockById(env.graph, target.blockId);
		if (!targetBlock) continue;
		env.defs[targetBlock.type]?.execute?.(targetBlock, ctx, env, target.socket);
		if (isFgEventTransitivePropagationStopped(env.events)) break;
	}
}
/** Register a new async task owned by `block`. Returns the task (with a unique
*  token) so the caller can stash handles on `task.state`. A block may own
*  several concurrent tasks. */
function addPending(ctx, block, state = {}) {
	const task = {
		blockId: block.id,
		token: ctx._tokenSeq++,
		canceled: false,
		done: false,
		state
	};
	ctx.pending.push(task);
	return task;
}
/** True while `task` is still live (present, not canceled, not done). */
function stillPending(ctx, task) {
	return !task.canceled && !task.done && ctx.pending.indexOf(task) >= 0;
}
/** Cancel every outstanding task owned by `block` (marks them; compacted later). */
function cancelPendingForBlock(ctx, block) {
	for (const task of ctx.pending) if (task.blockId === block.id) task.canceled = true;
}
/** Drop canceled/done tasks from `ctx.pending` in place (preserves order). */
function compactPending(ctx) {
	let write = 0;
	for (let read = 0; read < ctx.pending.length; read++) {
		const task = ctx.pending[read];
		if (task && !task.canceled && !task.done) ctx.pending[write++] = task;
	}
	ctx.pending.length = write;
}
/** Instantiate runtime state for a parsed graph (variables seeded live). */
function createFgContext(graph, opts) {
	const userVariables = {};
	for (const name of Object.keys(graph.variables)) userVariables[name] = graph.variables[name].value;
	return {
		connectionValues: {},
		executionVariables: {},
		userVariables,
		pending: [],
		rightHanded: opts?.rightHanded ?? false,
		_tokenSeq: 0
	};
}
/** Build the resolved env: await every block def the graph needs (registry or
*  wiring override), then attach accessors/animations/caps/bus.
*
*  Unknown op policy: the registry returns `null` for an unknown type and this
*  loader FAILS LOUDLY (throws with the offending types) so a `KHR_interactivity`
*  asset can't silently render a broken interaction. */
async function createFgEnv(graph, wiring = {}) {
	const defs = {};
	const unsupported = [];
	for (const block of graph.blocks) {
		if (defs[block.type]) continue;
		const override = wiring.defs?.[block.type];
		if (override) {
			defs[block.type] = override;
			continue;
		}
		const loader = getBlockDef(block.type);
		if (!loader) {
			if (!unsupported.includes(block.type)) unsupported.push(block.type);
			continue;
		}
		defs[block.type] = await loader();
	}
	if (unsupported.length > 0) ThrowLiteError(99, unsupported.join(", "));
	return {
		graph,
		defs,
		accessors: wiring.accessors ?? {},
		resolveAccessor: wiring.resolveAccessor,
		animations: wiring.animations ?? [],
		caps: wiring.caps ?? {},
		events: wiring.events ?? createFgEventBus(),
		_assetScope: wiring._assetScope
	};
}
/** Assemble a runtime from a graph + wiring (creates context + env). */
async function createFgRuntime(graph, wiring = {}, opts) {
	const env = await createFgEnv(graph, wiring);
	return {
		graph,
		context: createFgContext(graph, opts),
		env,
		started: false,
		_unsub: []
	};
}
/** Init priority for event blocks: lower runs/subscribes first. Custom-event
*  receivers must be listening BEFORE the start cascade can send to them. */
function eventInitPriority(event) {
	switch (event) {
		case FgEventType.CustomEvent: return 0;
		case FgEventType.Pointer:
		case FgEventType.Key: return 1;
		case FgEventType.Tick: return 2;
		case FgEventType.Start: return 3;
		default: return 2;
	}
}
/** Subscribe all runtimes before firing any start blocks so graphs sharing a bus
* can receive events emitted by another graph's onStart flow. */
function startFlowGraphs(runtimes, isActive = () => true) {
	runtimes.filter(subscribeFlowGraph).filter(isActive).forEach(fireFlowGraphStart);
}
function subscribeFlowGraph(rt) {
	if (rt.started) return false;
	const { context: ctx, env } = rt;
	const eventBlocks = rt.graph.blocks.filter((b) => b.event !== void 0);
	eventBlocks.sort((a, b) => eventInitPriority(a.event) - eventInitPriority(b.event));
	for (const block of eventBlocks) {
		if (block.event === FgEventType.Start || block.event === FgEventType.Tick) continue;
		const def = env.defs[block.type];
		const unsub = subscribeFgEvent(env.events, block.event, (payload) => {
			ctx.executionVariables[`${block.id}:lastEvent`] = payload;
			def?.execute?.(block, ctx, env, block.event);
		}, rt);
		rt._unsub.push(unsub);
	}
	rt.started = true;
	return true;
}
function fireFlowGraphStart(rt) {
	pumpFlowGraphLifecycle(rt, FgEventType.Start, { event: "/extensions/KHR_interactivity/events/sceneReady" });
}
function pumpFlowGraphLifecycle(rt, event, payload) {
	const { context: ctx, env } = rt;
	const handlers = rt.graph.blocks.filter((block) => block.event === event).map((block) => (eventPayload) => {
		ctx.executionVariables[`${block.id}:lastEvent`] = eventPayload;
		env.defs[block.type]?.execute?.(block, ctx, env, event);
	});
	pumpFgEventHandlers(env.events, handlers, payload);
}
/** Pump one graph-scoped scene-tick event without advancing pending tasks. */
function pumpFlowGraphTick(rt, deltaMs) {
	pumpFlowGraphLifecycle(rt, FgEventType.Tick, {
		deltaMs,
		deltaTime: deltaMs / 1e3,
		event: "/extensions/KHR_interactivity/events/sceneTick"
	});
}
/** Advance pending work without pumping shared lifecycle events. The scene
* coordinator invokes this once per runtime after one scene-wide tick event. */
function advanceFlowGraphTasks(rt, deltaMs) {
	const { context: ctx, env } = rt;
	const snapshot = ctx.pending.slice();
	for (const task of snapshot) {
		if (task.canceled || !stillPending(ctx, task)) continue;
		const block = blockById(env.graph, task.blockId);
		if (block) env.defs[block.type]?.onTick?.(block, ctx, env, deltaMs, task);
	}
	compactPending(ctx);
}
/** Tear down: cancel pending tasks (invoking `cancelPending` once per block),
*  detach bus listeners, clear caches. Safe to call more than once. */
function disposeFlowGraph(rt) {
	const { context: ctx, env } = rt;
	for (const unsub of rt._unsub) unsub();
	rt._unsub.length = 0;
	const visited = /* @__PURE__ */ new Set();
	for (const task of ctx.pending) {
		task.canceled = true;
		if (!visited.has(task.blockId)) {
			visited.add(task.blockId);
			const block = blockById(env.graph, task.blockId);
			if (block) env.defs[block.type]?.cancelPending?.(block, ctx, env);
		}
	}
	ctx.pending.length = 0;
	for (const key of Object.keys(ctx.connectionValues)) delete ctx.connectionValues[key];
	for (const key of Object.keys(ctx.executionVariables)) delete ctx.executionVariables[key];
	rt.started = false;
}
function blockById(graph, id) {
	const index = graph.byId[id];
	return index === void 0 ? void 0 : graph.blocks[index];
}

// src/flow-graph/scene-flow-graph.ts
/** Attach a flow-graph runtime to a scene. The runtime starts on the first
*  frame (after which event listeners are live) and ticks every frame. The
*  runtime is auto-disposed when the scene is disposed. */
function attachFlowGraph(scene, rt) {
	let list = scene._flowGraphs;
	if (!list) {
		list = [];
		scene._flowGraphs = list;
	}
	list.push(rt);
	ensureFlowGraphCoordinator(scene);
	scene._flowGraphPointerRefresh?.();
}
/** Detach and dispose a flow-graph runtime previously attached to `scene`. */
function detachFlowGraph(scene, rt) {
	const list = scene._flowGraphs;
	if (list) {
		const i = list.indexOf(rt);
		if (i >= 0) list.splice(i, 1);
	}
	disposeFlowGraph(rt);
	scene._flowGraphPointerRefresh?.();
	if (list?.length === 0) removeFlowGraphCoordinator(scene);
}
function ensureFlowGraphCoordinator(scene) {
	if (scene._flowGraphTick) return;
	const tick = (deltaMs) => {
		const runtimes = scene._flowGraphs?.slice() ?? [];
		new Set(runtimes.map((runtime) => runtime.env.events)).forEach(flushFgEvents);
		const isAttached = (runtime) => scene._flowGraphs?.includes(runtime) ?? false;
		startFlowGraphs(runtimes, isAttached);
		for (const runtime of runtimes) if (isAttached(runtime)) pumpFlowGraphTick(runtime, deltaMs);
		for (const runtime of runtimes) if (isAttached(runtime)) advanceFlowGraphTasks(runtime, deltaMs);
	};
	const dispose = () => {
		(scene._flowGraphs?.splice(0) ?? []).forEach(disposeFlowGraph);
		scene._flowGraphPointerCleanup?.();
		removeFlowGraphCoordinator(scene);
	};
	scene._flowGraphTick = tick;
	scene._flowGraphDispose = dispose;
	scene._beforeRender.unshift(tick);
	scene._disposables.push(dispose);
}
function removeFlowGraphCoordinator(scene) {
	const tick = scene._flowGraphTick;
	if (tick) {
		const index = scene._beforeRender.indexOf(tick);
		if (index >= 0) scene._beforeRender.splice(index, 1);
	}
	const dispose = scene._flowGraphDispose;
	if (dispose) {
		const index = scene._disposables.indexOf(dispose);
		if (index >= 0) scene._disposables.splice(index, 1);
	}
	scene._flowGraphTick = void 0;
	scene._flowGraphDispose = void 0;
	if (scene._flowGraphBus) {
		clearFgEventBus(scene._flowGraphBus);
		scene._flowGraphBus = void 0;
	}
}
/** Get (or lazily create) the scene-scoped event bus shared by every flow graph
*  attached to `scene`. Sharing one bus lets graphs exchange custom events
*  (BJS `FlowGraphSceneEventCoordinator`). */
function flowGraphBus(scene) {
	let bus = scene._flowGraphBus;
	if (!bus) {
		bus = createFgEventBus();
		scene._flowGraphBus = bus;
	}
	return bus;
}
/** Scene-owned animation capabilities backing the Play/Stop animation blocks.
*  These tiny state transitions intentionally stay local: importing the
*  animation-group runtime from this optional feature makes Rollup split shared
*  animation code into every glTF bundle. */
function sceneAnimationCaps() {
	return {
		playAnimation: (group, opts) => {
			group.speedRatio = opts?.speed ?? 1;
			group.loopAnimation = opts?.loop ?? false;
			group.isPlaying = true;
			group._stopped = false;
		},
		stopAnimation: (group) => {
			group.isPlaying = false;
			group.currentTime = 0;
			group._stopped = true;
		},
		stopAnimationAt: (group, frame) => {
			const ctrl = group._ctrl;
			group.currentTime = frame / (group.frameRate || 60);
			group.isPlaying = false;
			if (ctrl) {
				ctrl.time = group.currentTime;
				ctrl.playing = false;
				ctrl.speedRatio = group.speedRatio;
				ctrl.loop = group.loopAnimation;
				ctrl._setMask?.(group.mask ?? null);
				if (!group._stopped || !group._gltfMixer) {
					ctrl.tick(0);
					group.currentTime = ctrl.time;
				}
			}
		}
	};
}
/** Build + attach a runtime for every flow graph loaded onto a container. Binds
*  the graph's pre-resolved accessors, the container's animation groups (indexed
*  by glTF order), and scene-owned animation capabilities, then drives each
*  runtime through the scene's frame loop. Returns the attached runtimes. */
async function runFlowGraphs(scene, loaded, animations = []) {
	const caps = sceneAnimationCaps();
	const events = flowGraphBus(scene);
	const runtimes = [];
	try {
		for (const lg of loaded) {
			const resolveAccessor = lg.resolveAccessor ? (pointer) => lg.resolveAccessor(pointer, scene, animations) : void 0;
			const rt = await createFgRuntime(lg.graph, {
				accessors: { ...lg.accessors },
				resolveAccessor,
				animations,
				caps,
				events,
				_assetScope: lg._assetScope
			}, { rightHanded: lg.rightHanded ?? true });
			attachFlowGraph(scene, rt);
			runtimes.push(rt);
		}
		return runtimes;
	} catch (error) {
		for (let i = runtimes.length - 1; i >= 0; i--) detachFlowGraph(scene, runtimes[i]);
		throw error;
	}
}

// src/flow-graph/editor-serialization.ts
var CLASS_ALIASES = {
	Fract: "Fraction",
	IsInf: "IsInfinity",
	ASin: "Asin",
	ACos: "Acos",
	ATan: "Atan",
	ATan2: "Atan2",
	ASinh: "Asinh",
	ACosh: "Acosh",
	ATanh: "Atanh",
	MathSmoothStep: "SmoothStep",
	IsNan: "IsNaN",
	Exp: "Exponential",
	ConditionalData: "Conditional",
	Transform: "TransformVector"
};
function editorClassToBlockType(className) {
	const shortName = className.replace(/^FlowGraph/, "").replace(/Block$/, "");
	return CLASS_ALIASES[shortName] ?? shortName;
}
function typeFromName(name) {
	switch (name) {
		case "number":
		case "Number": return FgType.Number;
		case "boolean":
		case "Boolean": return FgType.Boolean;
		case "string":
		case "String": return FgType.String;
		case "FlowGraphInteger": return FgType.Integer;
		case "Vector2": return FgType.Vector2;
		case "Vector3": return FgType.Vector3;
		case "Vector4": return FgType.Vector4;
		case "Quaternion": return FgType.Quaternion;
		case "Matrix": return FgType.Matrix;
		case "Matrix2D": return FgType.Matrix2D;
		case "Matrix3D": return FgType.Matrix3D;
		case "Color3": return FgType.Color3;
		case "Color4": return FgType.Color4;
		case "ref": return FgType.Reference;
		default: return FgType.Any;
	}
}
function parseEditorValue(value, options) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return value;
	const descriptor = value;
	const className = descriptor.type ?? descriptor.className;
	const raw = descriptor.value;
	const array = Array.isArray(raw) ? raw.map(Number) : [];
	switch (typeFromName(className)) {
		case FgType.Number:
		case FgType.Boolean:
		case FgType.String:
		case FgType.Reference: return Array.isArray(raw) ? raw[0] : raw;
		case FgType.Integer: return fgInt(Number(raw));
		case FgType.Vector2: return {
			x: array[0] ?? 0,
			y: array[1] ?? 0
		};
		case FgType.Vector3: return {
			x: array[0] ?? 0,
			y: array[1] ?? 0,
			z: array[2] ?? 0
		};
		case FgType.Vector4:
		case FgType.Quaternion: return {
			x: array[0] ?? 0,
			y: array[1] ?? 0,
			z: array[2] ?? 0,
			w: array[3] ?? 0
		};
		case FgType.Color3: return {
			r: array[0] ?? 0,
			g: array[1] ?? 0,
			b: array[2] ?? 0
		};
		case FgType.Color4: return {
			r: array[0] ?? 0,
			g: array[1] ?? 0,
			b: array[2] ?? 0,
			a: array[3] ?? 1
		};
		case FgType.Matrix2D: return fgMatrix2D(array);
		case FgType.Matrix3D: return fgMatrix3D(array);
		case FgType.Matrix: return new Float32Array(array);
		default:
			if ("className" in descriptor || "id" in descriptor || "name" in descriptor) return options.resolveReference?.(descriptor) ?? descriptor;
			return "value" in descriptor ? raw : descriptor;
	}
}
function inferType(value) {
	if (typeof value === "number") return FgType.Number;
	if (typeof value === "boolean") return FgType.Boolean;
	if (typeof value === "string") return FgType.String;
	if (isFgInt(value)) return FgType.Integer;
	if (isFgMatrix2D(value)) return FgType.Matrix2D;
	if (isFgMatrix3D(value)) return FgType.Matrix3D;
	if (value instanceof Float32Array && value.length === 16) return FgType.Matrix;
	if (value && typeof value === "object") {
		if ("w" in value) return FgType.Vector4;
		if ("z" in value) return FgType.Vector3;
		if ("x" in value && "y" in value) return FgType.Vector2;
		if ("r" in value && "a" in value) return FgType.Color4;
		if ("r" in value) return FgType.Color3;
	}
	return FgType.Any;
}
function parseConfig(serialized, dispatchEventsSynchronously, options) {
	const config = Object.fromEntries(Object.entries(serialized.config ?? {}).map(([key, value]) => [key, parseEditorValue(value, options)]));
	if (serialized.className === "FlowGraphSequenceBlock" && config.outputSignalCount === void 0) config.outputSignalCount = serialized.signalOutputs?.length ?? 1;
	if (serialized.className === "FlowGraphSendCustomEventBlock" || serialized.className === "FlowGraphReceiveCustomEventBlock") {
		const rawEventData = config.eventData;
		const eventData = Array.isArray(rawEventData) ? Object.fromEntries(rawEventData.filter((entry) => !!entry && typeof entry === "object" && "id" in entry).filter((entry) => entry.eventData !== false).map((entry) => [entry.id, entry])) : rawEventData;
		if (eventData) {
			config.valueNames = Object.keys(eventData);
			config.valueTypes = Object.values(eventData).map((entry) => typeFromName(entry.type));
			config.valueDefaults = Object.fromEntries(Object.entries(eventData).map(([name, entry]) => [name, parseEditorValue(entry.value, options)]));
		}
		config.dispatchEventsSynchronously = dispatchEventsSynchronously;
	}
	return config;
}
function mergeDataSockets(shape, serialized, context, options) {
	const byName = new Map(shape.map((socket) => [socket.name, socket]));
	return (serialized.length > 0 ? serialized : shape.map((socket) => ({
		uniqueId: "",
		name: socket.name
	}))).map((connection) => {
		const declared = byName.get(connection.name);
		const contextValue = connection.uniqueId ? context._connectionValues?.[connection.uniqueId] : void 0;
		const rawDefault = contextValue !== void 0 ? contextValue : connection.defaultValue ?? connection.richType?.defaultValue;
		const defaultValue = rawDefault === void 0 ? declared?.defaultValue : parseEditorValue(rawDefault, options);
		return {
			name: connection.name,
			type: declared?.type ?? typeFromName(connection.richType?.typeName),
			defaultValue
		};
	});
}
async function parseEditorGraph(serialized, context, dispatchEventsSynchronously, options) {
	const blocks = [];
	const defs = /* @__PURE__ */ new Map();
	const serializedBlocks = serialized.allBlocks ?? [];
	for (const source of serializedBlocks) {
		const type = editorClassToBlockType(source.className);
		const factory = getBlockDef(type);
		if (!factory) ThrowLiteError(69, JSON.stringify(source.className));
		const def = defs.get(type) ?? await factory();
		defs.set(type, def);
		const config = parseConfig(source, dispatchEventsSynchronously, options);
		if (source.className === "FlowGraphGetPropertyBlock" || source.className === "FlowGraphSetPropertyBlock") config.editorPropertyAccess = true;
		const shape = def.build(config);
		const signalInputNames = source.signalInputs?.length ? source.signalInputs.map((socket) => socket.name) : (shape.signalIn ?? []).map((socket) => socket.name);
		const signalOutputNames = source.signalOutputs?.length ? source.signalOutputs.map((socket) => socket.name) : (shape.signalOut ?? []).map((socket) => socket.name);
		blocks.push({
			id: source.uniqueId,
			type,
			config,
			dataIn: mergeDataSockets(shape.dataIn ?? [], source.dataInputs ?? [], context, options),
			dataOut: mergeDataSockets(shape.dataOut ?? [], source.dataOutputs ?? [], {}, options),
			signalIn: signalInputNames.map((name) => ({
				name,
				targets: []
			})),
			signalOut: signalOutputNames.map((name) => ({
				name,
				targets: []
			})),
			event: shape.event
		});
	}
	const dataOutputs = /* @__PURE__ */ new Map();
	const dataInputs = /* @__PURE__ */ new Map();
	const signalInputs = /* @__PURE__ */ new Map();
	const signalOutputs = /* @__PURE__ */ new Map();
	serializedBlocks.forEach((block) => {
		block.dataOutputs?.forEach((connection) => dataOutputs.set(connection.uniqueId, {
			blockId: block.uniqueId,
			socket: connection.name
		}));
		block.dataInputs?.forEach((connection) => dataInputs.set(connection.uniqueId, {
			blockId: block.uniqueId,
			socket: connection.name
		}));
		block.signalInputs?.forEach((connection) => signalInputs.set(connection.uniqueId, {
			blockId: block.uniqueId,
			socket: connection.name
		}));
		block.signalOutputs?.forEach((connection) => signalOutputs.set(connection.uniqueId, {
			blockId: block.uniqueId,
			socket: connection.name
		}));
	});
	const connectData = (target, producer) => {
		const input = blocks.find((block) => block.id === target.blockId)?.dataIn.find((socket) => socket.name === target.socket);
		if (input && !input.source) input.source = producer;
	};
	const connectSignal = (producer, target) => {
		const output = blocks.find((block) => block.id === producer.blockId)?.signalOut.find((socket) => socket.name === producer.socket);
		if (output && !output.targets.some((entry) => entry.blockId === target.blockId && entry.socket === target.socket)) output.targets.push(target);
	};
	serializedBlocks.forEach((source, index) => {
		const block = blocks[index];
		source.dataInputs?.forEach((connection) => {
			const producer = connection.connectedPointIds?.map((id) => dataOutputs.get(id)).find(Boolean);
			if (producer) connectData({
				blockId: block.id,
				socket: connection.name
			}, producer);
		});
		source.dataOutputs?.forEach((connection) => {
			for (const targetId of connection.connectedPointIds ?? []) {
				const target = dataInputs.get(targetId);
				if (target) connectData(target, {
					blockId: block.id,
					socket: connection.name
				});
			}
		});
		source.signalOutputs?.forEach((connection) => {
			for (const targetId of connection.connectedPointIds ?? []) {
				const target = signalInputs.get(targetId);
				if (target) connectSignal({
					blockId: block.id,
					socket: connection.name
				}, target);
			}
		});
		source.signalInputs?.forEach((connection) => {
			for (const producerId of connection.connectedPointIds ?? []) {
				const producer = signalOutputs.get(producerId);
				if (producer) connectSignal(producer, {
					blockId: block.id,
					socket: connection.name
				});
			}
		});
	});
	const variables = {};
	for (const [name, rawValue] of Object.entries(context._userVariables ?? {})) {
		const value = parseEditorValue(rawValue, options);
		const annotatedType = typeFromName(context._variableTypes?.[name]);
		variables[name] = {
			type: annotatedType === FgType.Any ? inferType(value) : annotatedType,
			value
		};
	}
	const byId = {};
	blocks.forEach((block, index) => byId[block.id] = index);
	return {
		blocks,
		byId,
		variables
	};
}
/** Parse coordinator JSON or legacy single-graph JSON saved by Babylon.js's
* Flow Graph Editor. Each serialized execution context becomes an independent
* Lite graph instance so context-local values remain isolated. */
async function parseFlowGraphEditorJson(serialized, options = {}) {
	if (!serialized || typeof serialized !== "object") ThrowLiteError(70);
	const root = serialized;
	const serializedGraphs = Array.isArray(root._flowGraphs) ? root._flowGraphs : [root];
	const dispatchEventsSynchronously = root.dispatchEventsSynchronously !== false;
	const sourceActiveIndex = typeof root.activeGraphIndex === "number" ? root.activeGraphIndex : 0;
	const graphs = [];
	const rightHanded = [];
	let activeGraphIndex = 0;
	for (let sourceIndex = 0; sourceIndex < serializedGraphs.length; sourceIndex++) {
		const graph = serializedGraphs[sourceIndex];
		if (!Array.isArray(graph.allBlocks)) ThrowLiteError(71, sourceIndex);
		if (sourceIndex === sourceActiveIndex) activeGraphIndex = graphs.length;
		const contexts = graph.executionContexts?.length ? graph.executionContexts : [{}];
		for (const context of contexts) {
			graphs.push(await parseEditorGraph(graph, context, dispatchEventsSynchronously, options));
			rightHanded.push(graph.rightHanded ?? false);
		}
	}
	return {
		graphs,
		rightHanded,
		activeGraphIndex,
		dispatchEventsSynchronously
	};
}

// src/flow-graph/gltf/json-pointer-template.ts
function decodeSegment(segment) {
	if (/~(?:[^01]|$)/.test(segment)) ThrowLiteError(94, JSON.stringify(segment));
	return segment.replace(/~1/g, "/").replace(/~0/g, "~");
}
function encodeSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function collapseLiteralBrackets(segment) {
	for (const bracket of [
		"[",
		"]",
		"{",
		"}"
	]) if ((segment.match(new RegExp(`\\${bracket}+`, "g")) ?? []).some((run) => run.length % 2 !== 0)) ThrowLiteError(95, JSON.stringify(segment));
	return segment.replace(/\[\[/g, "[").replace(/\]\]/g, "]").replace(/\{\{/g, "{").replace(/\}\}/g, "}");
}
function parameterId(segment, open, close) {
	if (!segment.startsWith(open) || !segment.endsWith(close)) return null;
	const id = segment.slice(1, -1);
	return id && ![
		"[",
		"]",
		"{",
		"}"
	].some((bracket) => id.includes(bracket)) ? id : null;
}
/** Parse and validate the KHR_interactivity JSON Pointer Template grammar. */
function parseJsonPointerTemplate(template) {
	if (!template.startsWith("/")) ThrowLiteError(96);
	const parameters = [];
	const ids = /* @__PURE__ */ new Set();
	return {
		segments: template.slice(1).split("/").map((encoded) => {
			const decoded = decodeSegment(encoded);
			const integer = parameterId(decoded, "[", "]");
			const reference = parameterId(decoded, "{", "}");
			const id = integer ?? reference;
			if (!id) return { literal: encodeSegment(collapseLiteralBrackets(decoded)) };
			if (ids.has(id)) ThrowLiteError(97, JSON.stringify(id));
			ids.add(id);
			const parameter = {
				id,
				kind: integer !== null ? "integer" : "reference"
			};
			parameters.push(parameter);
			return { parameter };
		}),
		parameters
	};
}
/** Substitute validated template parameters. Returning null indicates an invalid
* runtime value (negative integer, null/unknown ref, or wrong value kind). */
function substituteJsonPointerTemplate(parsed, valueFor) {
	const segments = [];
	for (const segment of parsed.segments) {
		if (segment.literal !== void 0) {
			segments.push(segment.literal);
			continue;
		}
		const parameter = segment.parameter;
		const value = valueFor(parameter);
		if (parameter.kind === "reference" && typeof value === "string") {
			const match = /(\d+)\/?$/.exec(value);
			if (match) {
				segments.push(match[1]);
				continue;
			}
		}
		const integer = typeof value === "number" ? value : typeof value === "object" && value && "value" in value ? value.value : NaN;
		if (typeof integer === "number" && Number.isInteger(integer) && integer >= 0) {
			segments.push(String(integer));
			continue;
		}
		return null;
	}
	return `/${segments.join("/")}`;
}

var FPS = (arr) => [(arr[0] ?? 0) * 60];
/** Native (no-extension) KHR_interactivity op → Lite block mapping. */
var NATIVE_OPS = {
	"event/onStart": {
		block: FgBlockType.SceneStart,
		flowOutputs: { out: "done" }
	},
	"event/onTick": {
		block: FgBlockType.SceneTick,
		outputValues: { timeSinceLastTick: "deltaTime" },
		flowOutputs: { out: "done" }
	},
	"flow/branch": {
		block: FgBlockType.Branch,
		flowOutputs: {
			true: "onTrue",
			false: "onFalse"
		}
	},
	"flow/sequence": {
		block: FgBlockType.Sequence,
		dynamicSequence: true
	},
	"flow/switch": {
		block: FgBlockType.Switch,
		valueInputs: { selection: "case" },
		configArrayKeys: { cases: "cases" },
		switchOutputs: true
	},
	"flow/for": {
		block: FgBlockType.ForLoop,
		configKeys: { initialIndex: "initialIndex" },
		flowOutputs: { loopBody: "executionFlow" }
	},
	"flow/while": {
		block: FgBlockType.WhileLoop,
		flowOutputs: { loopBody: "executionFlow" }
	},
	"flow/doN": {
		block: FgBlockType.DoN,
		valueInputs: { n: "maxExecutions" },
		outputValues: { currentCount: "executionCount" }
	},
	"flow/multiGate": {
		block: FgBlockType.MultiGate,
		dynamicSequence: true,
		configKeys: {
			isRandom: "isRandom",
			isLoop: "isLoop"
		}
	},
	"flow/waitAll": {
		block: FgBlockType.WaitAll,
		configKeys: { inputFlows: "inputSignalCount" }
	},
	"flow/throttle": {
		block: FgBlockType.Throttle,
		flowOutputs: { err: "error" }
	},
	"flow/setDelay": {
		block: FgBlockType.SetDelay,
		flowOutputs: { err: "error" },
		outputValues: { lastDelay: "lastDelayIndex" }
	},
	"flow/cancelDelay": {
		block: FgBlockType.CancelDelay,
		valueInputs: { delay: "delayIndex" }
	},
	"math/add": { block: FgBlockType.Add },
	"math/sub": { block: FgBlockType.Subtract },
	"math/mul": { block: FgBlockType.Multiply },
	"math/div": { block: FgBlockType.Divide },
	"math/rem": { block: FgBlockType.Modulo },
	"math/abs": { block: FgBlockType.Abs },
	"math/floor": { block: FgBlockType.Floor },
	"math/lt": { block: FgBlockType.LessThan },
	"math/clamp": { block: FgBlockType.Clamp },
	"math/combine2": { block: FgBlockType.CombineVector2 },
	"math/extract2": {
		block: FgBlockType.ExtractVector2,
		outputValues: {
			"0": "x",
			"1": "y"
		}
	},
	"math/neg": { block: FgBlockType.Negation },
	"math/sign": { block: FgBlockType.Sign },
	"math/ceil": { block: FgBlockType.Ceil },
	"math/round": { block: FgBlockType.Round },
	"math/trunc": { block: FgBlockType.Trunc },
	"math/fract": { block: FgBlockType.Fraction },
	"math/saturate": { block: FgBlockType.Saturate },
	"math/sqrt": { block: FgBlockType.SquareRoot },
	"math/cbrt": { block: FgBlockType.CubeRoot },
	"math/exp": { block: FgBlockType.Exponential },
	"math/log": { block: FgBlockType.Log },
	"math/log2": { block: FgBlockType.Log2 },
	"math/log10": { block: FgBlockType.Log10 },
	"math/rad": { block: FgBlockType.DegToRad },
	"math/deg": { block: FgBlockType.RadToDeg },
	"math/sin": { block: FgBlockType.Sin },
	"math/cos": { block: FgBlockType.Cos },
	"math/tan": { block: FgBlockType.Tan },
	"math/asin": { block: FgBlockType.Asin },
	"math/acos": { block: FgBlockType.Acos },
	"math/atan": { block: FgBlockType.Atan },
	"math/sinh": { block: FgBlockType.Sinh },
	"math/cosh": { block: FgBlockType.Cosh },
	"math/tanh": { block: FgBlockType.Tanh },
	"math/asinh": { block: FgBlockType.Asinh },
	"math/acosh": { block: FgBlockType.Acosh },
	"math/atanh": { block: FgBlockType.Atanh },
	"math/min": { block: FgBlockType.Min },
	"math/max": { block: FgBlockType.Max },
	"math/pow": { block: FgBlockType.Power },
	"math/atan2": { block: FgBlockType.Atan2 },
	"math/eq": { block: FgBlockType.Equality },
	"math/le": { block: FgBlockType.LessThanOrEqual },
	"math/gt": { block: FgBlockType.GreaterThan },
	"math/ge": { block: FgBlockType.GreaterThanOrEqual },
	"math/isNaN": { block: FgBlockType.IsNaN },
	"math/isInf": { block: FgBlockType.IsInfinity },
	"math/and": { block: FgBlockType.BitwiseAnd },
	"math/or": { block: FgBlockType.BitwiseOr },
	"math/xor": { block: FgBlockType.BitwiseXor },
	"math/not": { block: FgBlockType.BitwiseNot },
	"math/lsl": { block: FgBlockType.BitwiseLeftShift },
	"math/asr": { block: FgBlockType.BitwiseRightShift },
	"math/clz": { block: FgBlockType.LeadingZeros },
	"math/ctz": { block: FgBlockType.TrailingZeros },
	"math/popcnt": { block: FgBlockType.OneBitsCounter },
	"math/length": { block: FgBlockType.Length },
	"math/normalize": { block: FgBlockType.Normalize },
	"math/dot": { block: FgBlockType.Dot },
	"math/cross": { block: FgBlockType.Cross },
	"math/rotate3D": { block: FgBlockType.Rotate3D },
	"math/mix": { block: FgBlockType.MathInterpolation },
	"math/smoothStep": { block: FgBlockType.SmoothStep },
	"math/rgbToOkLCh": {
		block: FgBlockType.RGBToOkLCh,
		outputValues: {
			l: "l",
			c: "c",
			h: "h"
		}
	},
	"math/rgbFromOkLCh": {
		block: FgBlockType.RGBFromOkLCh,
		outputValues: {
			r: "r",
			g: "g",
			b: "b"
		}
	},
	"math/quatSlerp": { block: FgBlockType.MathSlerp },
	"math/slerp": { block: FgBlockType.VectorSlerp },
	"math/combine3": { block: FgBlockType.CombineVector3 },
	"math/combine4": { block: FgBlockType.CombineVector4 },
	"math/E": { block: FgBlockType.E },
	"math/Pi": { block: FgBlockType.PI },
	"math/Tau": { block: FgBlockType.Tau },
	"math/Inf": { block: FgBlockType.Inf },
	"math/NaN": { block: FgBlockType.NaN },
	"math/random": { block: FgBlockType.Random },
	"type/boolToFloat": { block: FgBlockType.BooleanToFloat },
	"type/boolToInt": { block: FgBlockType.BooleanToInt },
	"type/floatToBool": { block: FgBlockType.FloatToBoolean },
	"type/intToBool": { block: FgBlockType.IntToBoolean },
	"type/intToFloat": { block: FgBlockType.IntToFloat },
	"type/floatToInt": { block: FgBlockType.FloatToInt },
	"math/extract3": {
		block: FgBlockType.ExtractVector3,
		outputValues: {
			"0": "x",
			"1": "y",
			"2": "z"
		}
	},
	"math/extract4": {
		block: FgBlockType.ExtractVector4,
		outputValues: {
			"0": "x",
			"1": "y",
			"2": "z",
			"3": "w"
		}
	},
	"math/rotate2D": {
		block: FgBlockType.Rotate2D,
		valueInputs: { angle: "b" }
	},
	"math/select": {
		block: FgBlockType.Conditional,
		valueInputs: {
			condition: "condition",
			a: "onTrue",
			b: "onFalse"
		}
	},
	"math/switch": {
		block: FgBlockType.DataSwitch,
		configArrayKeys: { cases: "cases" }
	},
	"math/transform": { block: FgBlockType.TransformVector },
	"math/transpose": { block: FgBlockType.Transpose },
	"math/determinant": { block: FgBlockType.Determinant },
	"math/inverse": { block: FgBlockType.InvertMatrix },
	"math/matMul": { block: FgBlockType.MatrixMultiplication },
	"math/matCompose": {
		block: FgBlockType.MatrixCompose,
		valueInputs: {
			translation: "position",
			rotation: "rotationQuaternion",
			scale: "scaling"
		}
	},
	"math/matDecompose": {
		block: FgBlockType.MatrixDecompose,
		valueInputs: { a: "input" },
		outputValues: {
			translation: "position",
			rotation: "rotationQuaternion",
			scale: "scaling"
		}
	},
	"math/combine2x2": {
		block: FgBlockType.CombineMatrix2D,
		valueInputs: {
			a: "input_0",
			b: "input_1",
			c: "input_2",
			d: "input_3"
		}
	},
	"math/combine3x3": {
		block: FgBlockType.CombineMatrix3D,
		valueInputs: {
			a: "input_0",
			b: "input_1",
			c: "input_2",
			d: "input_3",
			e: "input_4",
			f: "input_5",
			g: "input_6",
			h: "input_7",
			i: "input_8"
		}
	},
	"math/combine4x4": {
		block: FgBlockType.CombineMatrix,
		valueInputs: {
			a: "input_0",
			b: "input_1",
			c: "input_2",
			d: "input_3",
			e: "input_4",
			f: "input_5",
			g: "input_6",
			h: "input_7",
			i: "input_8",
			j: "input_9",
			k: "input_10",
			l: "input_11",
			m: "input_12",
			n: "input_13",
			o: "input_14",
			p: "input_15"
		}
	},
	"math/extract2x2": {
		block: FgBlockType.ExtractMatrix2D,
		valueInputs: { a: "input" },
		outputValues: {
			"0": "output_0",
			"1": "output_1",
			"2": "output_2",
			"3": "output_3"
		}
	},
	"math/extract3x3": {
		block: FgBlockType.ExtractMatrix3D,
		valueInputs: { a: "input" },
		outputValues: {
			"0": "output_0",
			"1": "output_1",
			"2": "output_2",
			"3": "output_3",
			"4": "output_4",
			"5": "output_5",
			"6": "output_6",
			"7": "output_7",
			"8": "output_8"
		}
	},
	"math/extract4x4": {
		block: FgBlockType.ExtractMatrix,
		valueInputs: { a: "input" },
		outputValues: {
			"0": "output_0",
			"1": "output_1",
			"2": "output_2",
			"3": "output_3",
			"4": "output_4",
			"5": "output_5",
			"6": "output_6",
			"7": "output_7",
			"8": "output_8",
			"9": "output_9",
			"10": "output_10",
			"11": "output_11",
			"12": "output_12",
			"13": "output_13",
			"14": "output_14",
			"15": "output_15"
		}
	},
	"math/quatConjugate": { block: FgBlockType.Conjugate },
	"math/quatAngleBetween": { block: FgBlockType.AngleBetween },
	"math/quatFromAxisAngle": {
		block: FgBlockType.QuaternionFromAxisAngle,
		valueInputs: {
			axis: "a",
			angle: "b"
		}
	},
	"math/quatToAxisAngle": { block: FgBlockType.AxisAngleFromQuaternion },
	"math/quatFromDirections": { block: FgBlockType.QuaternionFromDirections },
	"math/quatFromUpForward": {
		block: FgBlockType.QuaternionFromUpForward,
		valueInputs: {
			up: "a",
			forward: "b"
		}
	},
	"math/quatFromAngles": {
		block: FgBlockType.QuaternionFromAngles,
		valueInputs: {
			x: "a",
			y: "b",
			z: "c"
		},
		configKeys: { order: "order" }
	},
	"math/quatMul": { block: FgBlockType.QuaternionMultiplication },
	"variable/get": {
		block: FgBlockType.GetVariable,
		variableConfigKey: "variable"
	},
	"variable/set": {
		block: FgBlockType.SetVariable,
		configArrayKeys: { variables: "variables" }
	},
	"pointer/get": {
		block: FgBlockType.GetProperty,
		pointer: true
	},
	"pointer/set": {
		block: FgBlockType.SetProperty,
		pointer: true,
		flowOutputs: { err: "error" }
	},
	"animation/start": {
		block: FgBlockType.PlayAnimation,
		valueInputs: {
			startTime: "from",
			endTime: "to"
		},
		valueTransform: {
			startTime: FPS,
			endTime: FPS
		},
		connectedValueScale: {
			startTime: 60,
			endTime: 60
		},
		flowOutputs: { err: "error" }
	},
	"animation/stop": {
		block: FgBlockType.StopAnimation,
		flowOutputs: { err: "error" }
	},
	"animation/stopAt": {
		block: FgBlockType.StopAnimation,
		valueInputs: { stopTime: "stopAtFrame" },
		valueTransform: { stopTime: FPS },
		connectedValueScale: { stopTime: 60 },
		flowOutputs: { err: "error" }
	},
	"debug/log": {
		block: FgBlockType.ConsoleLog,
		configKeys: { message: "messageTemplate" }
	},
	"event/send": {
		block: FgBlockType.SendCustomEvent,
		configKeys: { event: "eventId" }
	},
	"event/receive": {
		block: FgBlockType.ReceiveCustomEvent,
		configKeys: { event: "eventId" },
		flowOutputs: { out: "done" }
	},
	"event/stopPropagation": { block: FgBlockType.StopEventPropagation },
	"ref/eq": { block: FgBlockType.Equality },
	"variable/interpolate": {
		block: FgBlockType.ValueInterpolation,
		variableConfigKey: "variable",
		valueInputs: {
			value: "endValue",
			duration: "duration",
			p1: "p1",
			p2: "p2"
		},
		configKeys: { useSlerp: "useSlerp" },
		flowOutputs: { err: "error" }
	},
	"pointer/interpolate": {
		block: FgBlockType.ValueInterpolation,
		pointer: true,
		valueInputs: {
			value: "endValue",
			duration: "duration",
			p1: "p1",
			p2: "p2"
		},
		flowOutputs: { err: "error" }
	}
};
/** Extension-namespaced op tables, keyed by `declaration.extension`. */
var EXTENSION_OPS = {
	BABYLON: { "flow/log": { block: FgBlockType.ConsoleLog } },
	KHR_node_selectability: { "event/onSelect": {
		block: FgBlockType.OnSelect,
		nodeConfigKey: "nodeIndex"
	} }
};
/** Look up the Lite mapping for a glTF op, honoring the declaration `extension`.
*  Returns `null` for an unknown op so the parser can fail loudly. */
function getOpMapping(op, extension) {
	if (extension) return EXTENSION_OPS[extension]?.[op] ?? null;
	return NATIVE_OPS[op] ?? null;
}

// src/flow-graph/gltf/interactivity-parser.ts
var SIGNATURE_TO_FGTYPE = {
	bool: FgType.Boolean,
	int: FgType.Integer,
	float: FgType.Number,
	float2: FgType.Vector2,
	float3: FgType.Vector3,
	float4: FgType.Vector4,
	float2x2: FgType.Matrix2D,
	float3x3: FgType.Matrix3D,
	float4x4: FgType.Matrix,
	ref: FgType.Reference
};
/** Coerce a glTF flat value array into an `FgValue` of the given type. */
function arrayToFgValue(arr, type) {
	const missingNumber = arr === void 0 ? NaN : 0;
	const numberAt = (index) => {
		const value = arr?.[index];
		return typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value) : missingNumber;
	};
	switch (type) {
		case FgType.Boolean: return !!arr?.[0];
		case FgType.Integer: return fgInt(numberAt(0) || 0);
		case FgType.Number: return numberAt(0);
		case FgType.Reference:
		case FgType.String: return typeof arr?.[0] === "string" ? arr[0] : "";
		case FgType.Vector2: return {
			x: numberAt(0),
			y: numberAt(1)
		};
		case FgType.Vector3: return {
			x: numberAt(0),
			y: numberAt(1),
			z: numberAt(2)
		};
		case FgType.Vector4:
		case FgType.Quaternion: return {
			x: numberAt(0),
			y: numberAt(1),
			z: numberAt(2),
			w: numberAt(3)
		};
		case FgType.Matrix2D: return fgMatrix2D(Array.from({ length: 4 }, (_, i) => numberAt(i)));
		case FgType.Matrix3D: return fgMatrix3D(Array.from({ length: 9 }, (_, i) => numberAt(i)));
		case FgType.Matrix: {
			const m = /* @__PURE__ */ new Float32Array(16);
			for (let i = 0; i < 16; i++) m[i] = numberAt(i);
			return m;
		}
		default: return arr?.[0];
	}
}
/** Compute a node's per-flow-key → Lite signal-output-name map (handles the
*  dynamic sequence renaming and switch-style integer-key prefixing). */
function flowOutputName(mapping, flowKeys, key) {
	if (mapping.dynamicSequence) return `out_${flowKeys.indexOf(key)}`;
	if (mapping.switchOutputs && key !== "default") return `out_${key}`;
	return mapping.flowOutputs?.[key] ?? key;
}
/** Parse one KHR_interactivity graph object into an `FgGraph` + pointer list. */
async function parseInteractivityGraph(json) {
	const signatures = (json.types ?? []).map((type) => type.signature);
	if (new Set(signatures).size !== signatures.length) ThrowLiteError(72);
	const types = signatures.map((signature) => {
		const type = SIGNATURE_TO_FGTYPE[signature];
		if (!type) ThrowLiteError(73, JSON.stringify(signature));
		return type;
	});
	const declarations = json.declarations ?? [];
	const nodes = json.nodes ?? [];
	const mappings = [];
	for (const node of nodes) {
		const decl = declarations[node.declaration];
		const mapping = decl ? getOpMapping(decl.op, decl.extension) : null;
		if (!decl) ThrowLiteError(74, node.declaration);
		mappings.push(mapping);
	}
	const variables = {};
	(json.variables ?? []).forEach((v, i) => {
		const t = types[v.type] ?? FgType.Any;
		if (!types[v.type]) ThrowLiteError(75, i, v.type);
		variables[String(i)] = {
			type: t,
			value: arrayToFgValue(v.value, t)
		};
	});
	let anonymousEventIndex = 0;
	const events = (json.events ?? []).map((event, index) => {
		const values = Object.entries(event.values ?? {}).map(([name, value]) => {
			const type = types[value.type];
			if (!type) ThrowLiteError(76, index, JSON.stringify(name), value.type);
			return {
				name,
				type,
				value: arrayToFgValue(value.value, type)
			};
		});
		return {
			id: event.id ?? `internalEvent_${anonymousEventIndex++}`,
			values
		};
	});
	const blocks = [];
	const pointers = [];
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		const mapping = mappings[i];
		const declaration = declarations[node.declaration];
		const config = {};
		if (!mapping) {
			config.inputs = Object.entries(declaration.inputValueSockets ?? {}).map(([name, socket]) => ({
				name,
				type: types[socket.type] ?? FgType.Any
			}));
			config.outputs = Object.entries(declaration.outputValueSockets ?? {}).map(([name, socket]) => {
				const type = types[socket.type] ?? FgType.Any;
				return {
					name,
					type,
					defaultValue: arrayToFgValue(void 0, type)
				};
			});
			config.signalInputs = Object.keys(declaration.inputFlowSockets ?? { in: {} });
		}
		if (mapping?.dynamicSequence) config.outputSignalCount = Object.keys(node.flows ?? {}).length;
		if (mapping?.variableConfigKey) {
			const idx = node.configuration?.[mapping.variableConfigKey]?.value?.[0];
			if (typeof idx !== "number" || !json.variables?.[idx]) ThrowLiteError(77, declaration.op, i, String(idx));
			config.variable = String(idx);
		}
		if (mapping?.nodeConfigKey) config[mapping.nodeConfigKey] = node.configuration?.[mapping.nodeConfigKey]?.value?.[0];
		if (mapping?.configKeys) for (const [gltfKey, liteName] of Object.entries(mapping.configKeys)) {
			const raw = node.configuration?.[gltfKey]?.value;
			if (raw !== void 0) config[liteName] = raw[0];
		}
		if (mapping?.configArrayKeys) for (const [gltfKey, liteName] of Object.entries(mapping.configArrayKeys)) {
			const raw = node.configuration?.[gltfKey]?.value;
			if (raw !== void 0) config[liteName] = raw;
		}
		if (declaration.op === "variable/set") {
			const current = node.configuration?.variables?.value;
			const legacy = node.configuration?.variable?.value?.[0];
			const indices = current ?? (typeof legacy === "number" ? [legacy] : []);
			if (indices.length === 0 || indices.some((index) => typeof index !== "number" || !json.variables?.[index]) || new Set(indices).size !== indices.length) ThrowLiteError(78, i);
			const variableIndices = indices;
			for (const index of variableIndices) {
				const input = node.values?.[String(index)];
				if (!input) ThrowLiteError(79, i, index);
				const expectedType = types[json.variables[index].type];
				if (input.type !== void 0 && types[input.type] !== expectedType) ThrowLiteError(80, i, index);
			}
			config.variables = variableIndices;
			config.variableTypes = Object.fromEntries(variableIndices.map((index) => [String(index), types[json.variables[index].type] ?? FgType.Any]));
		}
		if (mapping?.pointer) {
			const template = node.configuration?.pointer?.value?.[0];
			if (!template) ThrowLiteError(81, i);
			let parsedTemplate;
			try {
				parsedTemplate = parseJsonPointerTemplate(template);
			} catch (error) {
				throw new Error(`KHR_interactivity: node ${i} has an invalid pointer template: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
			}
			for (const parameter of parsedTemplate.parameters) {
				const input = node.values?.[parameter.id];
				if (!input) ThrowLiteError(82, i, JSON.stringify(parameter.id));
				const actualType = input.type === void 0 ? void 0 : types[input.type];
				const expectedType = parameter.kind === "integer" ? FgType.Integer : FgType.Reference;
				const legacyNumericReference = parameter.kind === "reference" && (actualType === FgType.Integer || actualType === FgType.Number);
				if (actualType !== void 0 && actualType !== expectedType && !legacyNumericReference) ThrowLiteError(83, i, JSON.stringify(parameter.id));
			}
			const resolved = substituteJsonPointerTemplate(parsedTemplate, (parameter) => {
				const input = node.values?.[parameter.id];
				return input?.node === void 0 ? input?.value?.[0] : void 0;
			});
			const segments = parsedTemplate.parameters.map((parameter) => parameter.id);
			config.pointerParameterIds = segments;
			const reserved = declaration.op === "pointer/set" ? ["value"] : declaration.op === "pointer/interpolate" ? [
				"value",
				"duration",
				"p1",
				"p2"
			] : [];
			if (segments.some((parameter) => reserved.includes(parameter))) ThrowLiteError(84, declaration.op, i);
			if (resolved === null) {
				config.pointerTemplate = template;
				config.pointerSegments = segments;
			} else {
				config.accessor = resolved;
				if (!pointers.includes(resolved)) pointers.push(resolved);
			}
			const configuredType = node.configuration?.type?.value?.[0];
			const inferredType = declaration.op === "pointer/set" ? node.values?.value?.type : void 0;
			const typeIndex = typeof configuredType === "number" ? configuredType : inferredType;
			if (typeIndex !== void 0) {
				if (!types[typeIndex]) ThrowLiteError(85, declaration.op, i, String(typeIndex));
				config.type = types[typeIndex];
			}
		}
		if (declaration.op === "event/send" || declaration.op === "event/receive") {
			const eventIndex = node.configuration?.event?.value?.[0];
			if (typeof eventIndex !== "number" || !events[eventIndex]) ThrowLiteError(86, i, String(eventIndex));
			const event = events[eventIndex];
			config.eventId = event.id;
			config.valueNames = event.values.map((value) => value.name);
			config.valueTypes = event.values.map((value) => value.type);
			config.valueDefaults = Object.fromEntries(event.values.map((value) => [value.name, value.value]));
			config.dispatchEventsSynchronously = false;
		}
		if (declaration.op === "variable/interpolate" || declaration.op === "pointer/interpolate") {
			for (const socket of [
				"value",
				"duration",
				"p1",
				"p2"
			]) if (!node.values?.[socket]) ThrowLiteError(87, declaration.op, i, socket);
			let interpolationType;
			if (declaration.op === "variable/interpolate") {
				const variableIndex = node.configuration?.variable?.value?.[0];
				if (typeof variableIndex !== "number" || !json.variables?.[variableIndex]) ThrowLiteError(88, i, String(variableIndex));
				interpolationType = types[json.variables[variableIndex].type];
				config.variable = String(variableIndex);
				if (config.useSlerp === true && interpolationType !== FgType.Vector4) ThrowLiteError(89, i);
			} else {
				const typeIndex = node.configuration?.type?.value?.[0];
				if (typeof typeIndex !== "number" || !types[typeIndex]) ThrowLiteError(90, i, String(typeIndex));
				interpolationType = types[typeIndex];
			}
			if (interpolationType === FgType.Boolean || interpolationType === FgType.Integer) ThrowLiteError(91, declaration.op, i, interpolationType);
			config.type = interpolationType;
		}
		const blockType = mapping?.block ?? "NoOp";
		const shape = (await getBlockDef(blockType)()).build(config);
		blocks.push({
			id: `node_${i}`,
			type: blockType,
			config,
			dataIn: [...shape.dataIn ?? []],
			dataOut: shape.dataOut ?? [],
			signalIn: shape.signalIn ?? [],
			signalOut: (shape.signalOut ?? []).map((s) => ({
				name: s.name,
				targets: []
			})),
			event: shape.event
		});
	}
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		const mapping = mappings[i];
		const block = blocks[i];
		for (const [gltfKey, entry] of Object.entries(node.values ?? {})) {
			const inputName = mapping?.valueInputs?.[gltfKey] ?? gltfKey;
			const socket = block.dataIn.find((d) => d.name === inputName);
			if (!socket) continue;
			if (entry.node !== void 0) {
				if (!blocks[entry.node]) ThrowLiteError(92, i, entry.node);
				const producer = mappings[entry.node];
				const gltfSocket = entry.socket ?? "value";
				socket.source = {
					blockId: `node_${entry.node}`,
					socket: producer?.outputValues?.[gltfSocket] ?? gltfSocket,
					scale: mapping?.connectedValueScale?.[gltfKey]
				};
			} else {
				const raw = entry.value;
				const transform = mapping?.valueTransform?.[gltfKey];
				socket.defaultValue = arrayToFgValue(transform && raw ? transform(raw) : raw, types[entry.type ?? -1] ?? socket.type);
			}
		}
		const flowKeys = Object.keys(node.flows ?? {});
		for (const key of flowKeys) {
			const flow = node.flows[key];
			if (!blocks[flow.node]) ThrowLiteError(93, i, JSON.stringify(key), flow.node);
			if (!mapping) continue;
			const outName = flowOutputName(mapping, flowKeys, key);
			const out = block.signalOut.find((s) => s.name === outName);
			if (!out) continue;
			out.targets.push({
				blockId: `node_${flow.node}`,
				socket: flow.socket ?? "in"
			});
		}
	}
	const byId = {};
	blocks.forEach((b, i) => byId[b.id] = i);
	return {
		graph: {
			blocks,
			byId,
			variables
		},
		pointers
	};
}

// src/flow-graph/gltf/object-model-mapping.ts
/** Supported `/nodes/{index}/<prop>` tails. glTF uses RH coordinates; the Lite
*  import root carries the RH→LH conversion, so accessors read/write the node's
*  LOCAL TRS with raw glTF values (no per-accessor handedness flip for
*  translation/scale). Rotation handedness is revisited in Phase 3. */
var NODE_TRS_PROPS = {
	translation: {
		prop: "translation",
		type: FgType.Vector3
	},
	rotation: {
		prop: "rotation",
		type: FgType.Quaternion
	},
	scale: {
		prop: "scale",
		type: FgType.Vector3
	}
};

// src/flow-graph/gltf/path-converter.ts
/** Build the PointerContext the animation-pointer registry expects. */
function animCtx(ctx) {
	return {
		nodes: ctx.nodeMap,
		materials: ctx.materials,
		_json: ctx.json
	};
}
/** Parse `/nodes/{index}/{prop}` → `{ nodeIndex, prop }`, or `null` when the
*  pointer is not a supported node-TRS path. */
function parseNodeTrsPointer(pointer) {
	const m = /^\/nodes\/(\d+)\/(translation|rotation|scale)$/.exec(pointer);
	if (!m) return null;
	return {
		nodeIndex: Number(m[1]),
		prop: m[2]
	};
}
var MAT_UV_RE = /^\/materials\/(\d+)\/(?:pbrMetallicRoughness\/baseColorTexture|emissiveTexture|normalTexture|occlusionTexture)\/extensions\/KHR_texture_transform\/(offset|scale)$/;
var VISIBILITY_RE = /^\/nodes\/(\d+)\/extensions\/KHR_node_visibility\/visible$/;
var SELECTABILITY_RE = /^\/nodes\/(\d+)\/extensions\/KHR_node_selectability\/selectable$/;
var SUPPORTED_EXTENSIONS = /* @__PURE__ */ new Set([
	"EXT_lights_image_based",
	"EXT_mesh_gpu_instancing",
	"EXT_meshopt_compression",
	"KHR_animation_pointer",
	"KHR_draco_mesh_compression",
	"KHR_gaussian_splatting",
	"KHR_interactivity",
	"KHR_lights_punctual",
	"KHR_materials_anisotropy",
	"KHR_materials_clearcoat",
	"KHR_materials_diffuse_transmission",
	"KHR_materials_dispersion",
	"KHR_materials_emissive_strength",
	"KHR_materials_ior",
	"KHR_materials_iridescence",
	"KHR_materials_pbrSpecularGlossiness",
	"KHR_materials_sheen",
	"KHR_materials_specular",
	"KHR_materials_transmission",
	"KHR_materials_unlit",
	"KHR_materials_variants",
	"KHR_materials_volume",
	"KHR_mesh_quantization",
	"KHR_node_selectability",
	"KHR_node_visibility",
	"KHR_texture_basisu",
	"KHR_texture_transform",
	"KHR_xmp_json_ld"
]);
/** Resolve a literal-substituted JSON pointer to an `FgAccessor`, or `null` when
*  it addresses an unsupported path or an unreachable node/material. */
function resolvePointerAccessor(pointer, ctx) {
	const trs = parseNodeTrsPointer(pointer);
	if (trs) return resolveNodeTrs(trs.nodeIndex, trs.prop, ctx);
	const uv = MAT_UV_RE.exec(pointer);
	if (uv) return resolveMaterialUvTransform(pointer, Number(uv[1]), uv[2], ctx);
	const vis = VISIBILITY_RE.exec(pointer);
	if (vis) return resolveVisibility(pointer, Number(vis[1]), ctx);
	const sel = SELECTABILITY_RE.exec(pointer);
	if (sel) return resolveSelectability(Number(sel[1]), ctx);
	const animation = /^\/animations\/(\d+)\/extensions\/KHR_interactivity\/(isPlaying|minTime|maxTime|playhead|virtualPlayhead)$/.exec(pointer);
	if (animation) return resolveAnimationState(Number(animation[1]), animation[2], ctx);
	if (/^\/extensions\/KHR_interactivity(?:\/[^/]+)?\/activeCamera\//.test(pointer)) return resolveActiveCamera(pointer, ctx);
	if (/^\/extensions\/KHR_interactivity\/limits\/(maxActiveAnimations|maxActiveDelays|maxActivePropertyInterpolations|maxActiveVariableInterpolations)$/.exec(pointer)) return {
		type: FgType.Number,
		get: () => 2147483647
	};
	const version = /^\/extensions\/KHR_interactivity\/asset\/(majorVersion|minorVersion)$/.exec(pointer);
	if (version) {
		const [major = 2, minor = 0] = String(ctx.json?.asset?.version ?? "2.0").split(".").map(Number);
		return {
			type: FgType.Number,
			get: () => version[1] === "majorVersion" ? Math.min(major, 2) : major < 2 ? minor : 0
		};
	}
	const extensionEnabled = /^\/extensions\/KHR_interactivity\/asset\/extensions\/([^/]+)\/enabled$/.exec(pointer);
	if (extensionEnabled) {
		const used = ctx.json?.extensionsUsed ?? [];
		return {
			type: FgType.Boolean,
			get: () => used.includes(extensionEnabled[1]) && SUPPORTED_EXTENSIONS.has(extensionEnabled[1])
		};
	}
	return null;
}
function resolveAnimationState(index, property, ctx) {
	const animation = ctx.animations?.[index];
	if (!animation) return null;
	return {
		type: property === "isPlaying" ? FgType.Boolean : FgType.Number,
		target: animation,
		get: () => {
			switch (property) {
				case "isPlaying": return animation.isPlaying;
				case "minTime": return 0;
				case "maxTime": return animation.duration;
				default: return animation.currentTime;
			}
		}
	};
}
function resolveActiveCamera(pointer, ctx) {
	if (!ctx.scene) return null;
	const tail = pointer.substring(pointer.indexOf("/activeCamera/") + 14);
	const camera = () => ctx.scene.camera;
	const perspective = () => {
		const value = camera();
		return value && !value.ortho ? value : null;
	};
	const orthographic = () => {
		const value = camera();
		return value?.ortho ? value : null;
	};
	const numeric = (get) => ({
		type: FgType.Number,
		get
	});
	switch (tail) {
		case "position": return {
			type: FgType.Vector3,
			get: () => {
				const value = camera();
				return value ? {
					x: -value.worldMatrix[12],
					y: value.worldMatrix[13],
					z: value.worldMatrix[14]
				} : {
					x: NaN,
					y: NaN,
					z: NaN
				};
			}
		};
		case "rotation": return {
			type: FgType.Quaternion,
			get: () => {
				const value = camera();
				if (!value) return {
					x: NaN,
					y: NaN,
					z: NaN,
					w: NaN
				};
				const q = quatFromMatrix(value.worldMatrix);
				return {
					x: -q.x,
					y: q.y,
					z: q.z,
					w: -q.w
				};
			}
		};
		case "perspective/aspectRatio": return numeric(() => {
			if (!perspective()) return NaN;
			const surface = ctx.scene.surface;
			const width = surface._w ?? surface.canvas.width;
			const height = surface._h ?? surface.canvas.height;
			return height ? width / height : NaN;
		});
		case "perspective/yfov": return numeric(() => perspective()?.fov ?? NaN);
		case "perspective/znear": return numeric(() => perspective()?.nearPlane ?? NaN);
		case "perspective/zfar": return numeric(() => perspective()?.farPlane ?? NaN);
		case "orthographic/xmag": return numeric(() => {
			const value = orthographic();
			if (!value?.ortho) return NaN;
			const surface = ctx.scene.surface;
			const aspect = (surface._w ?? surface.canvas.width) / (surface._h ?? surface.canvas.height);
			return ((value.ortho.right ?? value.ortho.halfHeight * aspect) - (value.ortho.left ?? -value.ortho.halfHeight * aspect)) / 2;
		});
		case "orthographic/ymag": return numeric(() => {
			const value = orthographic();
			return value?.ortho ? ((value.ortho.top ?? value.ortho.halfHeight) - (value.ortho.bottom ?? -value.ortho.halfHeight)) / 2 : NaN;
		});
		case "orthographic/znear": return numeric(() => orthographic()?.nearPlane ?? NaN);
		case "orthographic/zfar": return numeric(() => orthographic()?.farPlane ?? NaN);
		default: return null;
	}
}
function quatFromMatrix(matrix) {
	const trace = matrix[0] + matrix[5] + matrix[10];
	if (trace > 0) {
		const s = Math.sqrt(trace + 1) * 2;
		return {
			x: (matrix[6] - matrix[9]) / s,
			y: (matrix[8] - matrix[2]) / s,
			z: (matrix[1] - matrix[4]) / s,
			w: s / 4
		};
	}
	if (matrix[0] > matrix[5] && matrix[0] > matrix[10]) {
		const s = Math.sqrt(1 + matrix[0] - matrix[5] - matrix[10]) * 2;
		return {
			x: s / 4,
			y: (matrix[4] + matrix[1]) / s,
			z: (matrix[8] + matrix[2]) / s,
			w: (matrix[6] - matrix[9]) / s
		};
	}
	if (matrix[5] > matrix[10]) {
		const s = Math.sqrt(1 + matrix[5] - matrix[0] - matrix[10]) * 2;
		return {
			x: (matrix[4] + matrix[1]) / s,
			y: s / 4,
			z: (matrix[9] + matrix[6]) / s,
			w: (matrix[8] - matrix[2]) / s
		};
	}
	const s = Math.sqrt(1 + matrix[10] - matrix[0] - matrix[5]) * 2;
	return {
		x: (matrix[8] + matrix[2]) / s,
		y: (matrix[9] + matrix[6]) / s,
		z: s / 4,
		w: (matrix[1] - matrix[4]) / s
	};
}
function resolveNodeTrs(nodeIndex, prop, ctx) {
	const node = ctx.nodeMap[nodeIndex];
	if (!node) return null;
	const entry = NODE_TRS_PROPS[prop];
	if (prop === "translation") return {
		type: entry.type,
		target: node,
		get: () => ({
			x: node.position.x,
			y: node.position.y,
			z: node.position.z
		}),
		set: (v) => {
			const p = toVec3(v);
			node.position.set(p.x, p.y, p.z);
		}
	};
	if (prop === "scale") return {
		type: entry.type,
		target: node,
		get: () => ({
			x: node.scaling.x,
			y: node.scaling.y,
			z: node.scaling.z
		}),
		set: (v) => {
			const p = toVec3(v);
			node.scaling.set(p.x, p.y, p.z);
		}
	};
	return {
		type: entry.type,
		target: node,
		get: () => ({
			x: node.rotationQuaternion.x,
			y: node.rotationQuaternion.y,
			z: node.rotationQuaternion.z,
			w: node.rotationQuaternion.w
		}),
		set: (v) => {
			const q = toQuat(v);
			node.rotationQuaternion.set(q.x, q.y, q.z, q.w);
		}
	};
}
/** Material `KHR_texture_transform` offset/scale (Vec2). WRITES reuse the shared
*  animation-pointer writer (per-texture isolation + UBO bump); READS sample the
*  runtime baseColorTexture's UV fields directly. */
function resolveMaterialUvTransform(pointer, matIndex, kind, ctx) {
	const mat = ctx.materials?.[matIndex];
	if (!mat) return null;
	const resolved = resolveAnimationPointer(pointer, animCtx(ctx));
	return {
		type: FgType.Vector2,
		target: mat,
		get: () => {
			const tex = mat.baseColorTexture;
			if (kind === "scale") return {
				x: tex?.uScale ?? 1,
				y: tex?.vScale ?? 1
			};
			return {
				x: tex?.uOffset ?? 0,
				y: tex?.vOffset ?? 0
			};
		},
		set: resolved ? (v) => {
			const p = toVec2(v);
			resolved.writer(Float32Array.of(p.x, p.y), 0);
		} : void 0
	};
}
/** `KHR_node_visibility/visible` (boolean). WRITES reuse the shared
*  animation-pointer writer (subtree cascade + visibility-epoch bump). */
function resolveVisibility(pointer, nodeIndex, ctx) {
	const node = ctx.nodeMap[nodeIndex];
	if (!node) return null;
	const resolved = resolveAnimationPointer(pointer, animCtx(ctx));
	return {
		type: FgType.Boolean,
		target: node,
		get: () => node.visible !== false,
		set: resolved ? (v) => {
			resolved.writer(Float32Array.of(v ? 1 : 0), 0);
		} : void 0
	};
}
/** `KHR_node_selectability/selectable` (boolean). The value round-trips here;
*  the scene Flow Graph picking bridge reads it to exclude disabled nodes. */
function resolveSelectability(nodeIndex, ctx) {
	const node = ctx.nodeMap[nodeIndex];
	if (!node) return null;
	let selectable = true;
	return {
		type: FgType.Boolean,
		target: node,
		get: () => selectable,
		set: (v) => {
			selectable = !!v;
		}
	};
}
function toVec2(v) {
	const o = v ?? {};
	return {
		x: o.x ?? 0,
		y: o.y ?? 0
	};
}
function toVec3(v) {
	const o = v ?? {};
	return {
		x: o.x ?? 0,
		y: o.y ?? 0,
		z: o.z ?? 0
	};
}
function toQuat(v) {
	const o = v ?? {};
	return {
		x: o.x ?? 0,
		y: o.y ?? 0,
		z: o.z ?? 0,
		w: o.w ?? 1
	};
}

// src/loader-gltf/gltf-feature-interactivity.ts
/** Build a glTF-material-index → runtime-material map by walking the node→mesh→
*  primitive hierarchy in the same order the loader instantiates GPU meshes
*  (mirrors KHR_animation_pointer's `materialMap`). Lets a `pointer/{get,set}` on
*  a material's UV transform reach the live PBR material. The same walk records
*  each primitive's source node for `event/onSelect`. */
function buildMaterialMap(json, meshes, assetScope) {
	const map = [];
	const nodes = json.nodes ?? [];
	let gpuIdx = 0;
	for (let ni = 0; ni < nodes.length; ni++) {
		const meshRef = nodes[ni]?.mesh;
		if (meshRef === void 0) continue;
		const prims = json.meshes?.[meshRef]?.primitives ?? [];
		for (let p = 0; p < prims.length; p++) {
			const matIdx = prims[p]?.material;
			const mesh = meshes[gpuIdx++];
			if (mesh) {
				mesh._gltfNodeIndex = ni;
				mesh._flowGraphAssetScope = assetScope;
			}
			if (matIdx !== void 0 && mesh) map[matIdx] = mesh.material;
		}
	}
	return map;
}
var feature = {
	id: "KHR_interactivity",
	async applyAsset(_meshes, _root, ctx) {
		const graphs = (ctx._json.extensions?.KHR_interactivity)?.graphs ?? [];
		const nodeMap = ctx._nodeMap ?? [];
		const assetScope = {};
		const resolveCtx = {
			nodeMap,
			materials: buildMaterialMap(ctx._json, _meshes, assetScope),
			json: ctx._json
		};
		const flowGraphs = [];
		for (let graphIndex = 0; graphIndex < graphs.length; graphIndex++) try {
			const { graph, pointers } = await parseInteractivityGraph(graphs[graphIndex]);
			const accessors = {};
			for (const pointer of pointers) {
				const accessor = resolvePointerAccessor(pointer, resolveCtx);
				if (accessor) accessors[pointer] = accessor;
			}
			flowGraphs.push({
				graph,
				rightHanded: true,
				accessors,
				resolveAccessor: (pointer, scene, animations) => resolvePointerAccessor(pointer, {
					...resolveCtx,
					scene,
					animations
				}),
				_assetScope: assetScope
			});
		} catch (error) {
			console.warn(`KHR_interactivity: rejected graph ${graphIndex}:`, error);
		}
		const editorJson = (ctx._json.extensions?.BABYLON_flow_graph)?.flowGraph;
		if (editorJson) try {
			const parsed = await parseFlowGraphEditorJson(editorJson, { resolveReference(value) {
				const id = value.id ?? value.name;
				return nodeMap.find((node) => node && ((node.id ?? node.name) === id || node.name === id));
			} });
			parsed.graphs.forEach((graph, index) => flowGraphs.push({
				graph,
				rightHanded: parsed.rightHanded[index],
				accessors: {},
				_assetScope: assetScope
			}));
		} catch (error) {
			console.warn("BABYLON_flow_graph: rejected editor graph JSON:", error);
		}
		if (flowGraphs.length === 0) return {};
		return {
			flowGraphs,
			_sceneSetup(scene, container) {
				let removed = false;
				let active = [];
				const runtimes = runFlowGraphs(scene, flowGraphs, container.animationGroups);
				container.flowGraphRuntimes = runtimes;
				_registerAssetContainerSceneCleanup(container, scene, () => {
					removed = true;
					active.forEach((runtime) => detachFlowGraph(scene, runtime));
					active = [];
				});
				runtimes.then((loaded) => {
					if (removed) loaded.forEach((runtime) => detachFlowGraph(scene, runtime));
					else active = loaded;
				}, () => void 0);
			}
		};
	}
};

var gltfFeatureInteractivity = /*#__PURE__*/Object.freeze({
	__proto__: null,
	default: feature
});

export { FgBlockType as F, _quatFromRotationBasis as _, FgEventType as a, activateSignal as b, FgType as c, defaultForType as d, setExecVar as e, fgInt as f, getExecVar as g, getDataValue as h, stopFgEventPropagation as i, allowFgEventPropagation as j, isFgInt as k, cancelPendingForBlock as l, addPending as m, parseJsonPointerTemplate as n, substituteJsonPointerTemplate as o, pumpFgEvent as p, queueFgEvent as q, FgAnimationValueType as r, setDataValue as s, animationTypeForFgType as t, isFgMatrix2D as u, fgMatrix2D as v, isFgMatrix3D as w, fgMatrix3D as x, gltfFeatureInteractivity as y };
//# sourceMappingURL=gltf-feature-interactivity-ACQYWjMT.esm.js.map
