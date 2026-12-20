export interface BreathPhase {
  cycleSeconds: number;
  inhaleSeconds: number;
  phaseSeconds: number;
  inhaling: boolean;
  secondsRemaining: number;
}

export function breathPhaseAt(elapsedMilliseconds: number, inhaleSeconds: number, exhaleSeconds: number): BreathPhase {
  const inhale = Number.isFinite(inhaleSeconds) && inhaleSeconds > 0 ? inhaleSeconds : 4;
  const exhale = Number.isFinite(exhaleSeconds) && exhaleSeconds > 0 ? exhaleSeconds : 6;
  const cycleSeconds = inhale + exhale;
  const phaseSeconds = (Math.max(0, elapsedMilliseconds) / 1000) % cycleSeconds;
  const inhaling = phaseSeconds < inhale;

  return {
    cycleSeconds,
    inhaleSeconds: inhale,
    phaseSeconds,
    inhaling,
    secondsRemaining: Math.ceil(inhaling ? inhale - phaseSeconds : cycleSeconds - phaseSeconds)
  };
}
