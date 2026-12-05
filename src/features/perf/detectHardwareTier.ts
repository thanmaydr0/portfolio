export type FxTier = 'ULTRA' | 'HIGH' | 'LOW' | 'OFF';

export interface HardwareProfileInput {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  saveData?: boolean;
  reducedMotion?: boolean;
  gpuRenderer?: string | null;
}

const SOFTWARE_GPU_PATTERN = /(swiftshader|llvmpipe|software|microsoft basic render)/i;

/**
 * Pure heuristic computing an initial FX tier from device capabilities.
 * Reduced motion always resolves to OFF; data-saver drops to LOW.
 */
export function detectHardwareTier(input: HardwareProfileInput): FxTier {
  if (input.reducedMotion) return 'OFF';
  if (input.saveData) return 'LOW';

  const cores = input.hardwareConcurrency ?? 4;
  const memory = input.deviceMemory ?? 4;
  const gpu = input.gpuRenderer ?? '';

  if (SOFTWARE_GPU_PATTERN.test(gpu) || cores <= 2 || memory <= 2) {
    return 'LOW';
  }

  if (cores >= 8 && memory >= 8) {
    return 'ULTRA';
  }

  return 'HIGH';
}

export function downgradeFxTier(current: FxTier): FxTier {
  switch (current) {
    case 'ULTRA':
      return 'HIGH';
    case 'HIGH':
      return 'LOW';
    case 'LOW':
    case 'OFF':
      return 'OFF';
  }
}

export function probeGpuRenderer(): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ??
      canvas.getContext('webgl') ??
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return null;

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? (gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) as string | null)
      : (gl.getParameter(gl.RENDERER) as string | null);

    // Release temporary probing context immediately so GPU slots stay free.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return renderer ? String(renderer) : null;
  } catch {
    return null;
  }
}
