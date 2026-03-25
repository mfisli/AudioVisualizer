// Audio visualizer configuration

/**
 * Controls the height of the audio wave.
 * - 1.0 = normal amplitude
 * - 2.0 = double the wave height
 * - 0.5 = half the wave height
 */
export const AMPLITUDE_MULTIPLIER = 2.0;

/**
 * Controls the smoothness/period of the wave by downsampling.
 * Higher values = smoother, more spread out wave with fewer peaks.
 * - 4 = detailed wave (default)
 * - 8 = moderately smooth
 * - 16 = very smooth, gentle curves
 * - 32 = ultra smooth, minimal detail
 */
export const WAVE_PERIOD = 32;

/**
 * Controls the sample averaging window for noise reduction.
 * Higher values = more averaging, smoother result.
 * - 8 = light smoothing (default)
 * - 16 = moderate smoothing
 * - 32 = heavy smoothing
 */
export const SMOOTHING_WINDOW = 32;

/**
 * Controls the fade speed of the ghost trail.
 * Lower values = longer trails, higher = shorter trails.
 * - 0.05 = long persistent trails
 * - 0.1 = medium trail
 * - 0.2 = subtle trail
 * - 1.0 = no trail
 */
export const TRAIL_FADE = 0.09;

/**
 * Controls microphone volume/gain.
 * Multiplies the raw audio signal.
 * - 1.0 = no boost
 * - 2.0 = 2x louder
 * - 5.0 = 5x louder (good for quiet environments)
 */
export const MIC_GAIN = 1.0;
