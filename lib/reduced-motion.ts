/** For code that runs outside render, such as timers and canvas loops. Components use motion's useReducedMotion. */
export const reducedMotionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)')
