const SOFTWARE_GPU = /swiftshader|llvmpipe|basic render/i;

/** False when the browser draws without a graphics card, or will not tell. Same check as the docs header. */
export function hasRealGpu() {
	const gl = document
		.createElement('canvas')
		.getContext('webgl', {failIfMajorPerformanceCaveat: true, powerPreference: 'low-power'});
	if (!gl) return false;
	const info = gl.getExtension('WEBGL_debug_renderer_info');
	const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
	gl.getExtension('WEBGL_lose_context')?.loseContext();
	return !SOFTWARE_GPU.test(renderer);
}
