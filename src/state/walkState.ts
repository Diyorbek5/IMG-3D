/** Erkin yurish holati (sahna va HUD o‘rtasida): sichqoncha qulflanganmi va tezlik ko‘paytiruvchisi */
export const walkState = { locked: false, speed: 1, listeners: new Set<() => void>() };
export const notifyWalk = () => walkState.listeners.forEach((f) => f());
