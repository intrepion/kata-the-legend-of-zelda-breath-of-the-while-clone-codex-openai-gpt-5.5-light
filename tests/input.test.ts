import { describe, expect, it } from "vitest";
import { InputState } from "../src/input";

function fakeInputs() {
  const input = new InputState();
  const target = new EventTarget();
  const windowTarget = new EventTarget();
  const captured: number[] = [];
  const canvas = Object.assign(target, { setPointerCapture: (id: number) => captured.push(id) });
  input.attach(canvas as unknown as HTMLElement, windowTarget as unknown as Window);
  function emit(on: EventTarget, name: string, props: Record<string, unknown> = {}) {
    const event = Object.assign(new Event(name, { cancelable: true }), props);
    on.dispatchEvent(event);
    return event.defaultPrevented;
  }
  return { input, target, windowTarget, emit, captured };
}

describe("Wildreach input", () => {
  it("leaves unrelated keyboard shortcuts alone and clears bound keys on release", () => {
    const { input, windowTarget: w, emit } = fakeInputs();
    expect(emit(w, "keydown", { code: "KeyQ" })).toBe(false);
    expect(input.actions.size).toBe(0);
    expect(emit(w, "keydown", { code: "KeyW" })).toBe(true);
    expect(emit(w, "keyup", { code: "KeyQ" })).toBe(false);
    expect(input.active("forward")).toBe(true);
    expect(emit(w, "keyup", { code: "KeyW" })).toBe(true);
    expect(input.active("forward")).toBe(false);
  });

  it("handles right and left buttons independently and consumes camera motion once", () => {
    const { input, target, emit, captured } = fakeInputs();
    emit(target, "pointerdown", { button: 2, pointerId: 7 });
    expect(input.secondary).toBe(true);
    expect(input.primary).toBe(false);
    emit(target, "pointerdown", { button: 0, pointerId: 7 });
    expect(input.primary).toBe(true);
    emit(target, "pointerup", { button: 2 });
    expect(input.secondary).toBe(false);
    expect(input.primary).toBe(true);
    emit(target, "pointerup", { button: 0 });
    expect(input.primary).toBe(false);
    expect(captured).toEqual([7, 7]);
    emit(target, "pointermove", { movementX: 8 });
    emit(target, "pointermove", { movementX: -3 });
    expect(input.consumePointerDeltaX()).toBe(5);
    expect(input.consumePointerDeltaX()).toBe(0);
    expect(emit(target, "contextmenu")).toBe(true);
  });
});
