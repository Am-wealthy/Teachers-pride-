/**
 * Browser Event & Image Helpers
 * Uses standard modern Web APIs (CustomEvent, Event, Image).
 */

export function createSafeCustomEvent<T = any>(
  type: string,
  detail?: T,
  options?: { bubbles?: boolean; cancelable?: boolean }
): Event {
  const bubbles = options?.bubbles ?? true;
  const cancelable = options?.cancelable ?? true;

  if (typeof window !== "undefined") {
    return new CustomEvent(type, { detail, bubbles, cancelable });
  }

  return { type, detail } as unknown as Event;
}

export function safeDispatchEvent(type: string, detail?: any, target: EventTarget = window): boolean {
  if (typeof window === "undefined" || !target) return false;
  try {
    return target.dispatchEvent(createSafeCustomEvent(type, detail));
  } catch (err) {
    console.warn("safeDispatchEvent notice:", err);
    return false;
  }
}

export function createSafeImage(): HTMLImageElement {
  if (typeof window !== "undefined") {
    return new Image();
  }
  return {} as HTMLImageElement;
}
