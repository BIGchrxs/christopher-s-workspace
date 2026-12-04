"use client";

import { useSyncExternalStore } from "react";

// Shared app state for the room, the computer and the lights

export type AppId = "projects" | "project" | "ida" | "stack" | "about" | "timeline" | "contact" | "terminal" | "monitor" | "trash" | "readme" | "pip" | "interests" | "flappy-pip" | "workshop-lab";

export type RoomPreset = "daylight" | "late-night" | "rain";

type State = {
  mode: "room" | "os";
  boot: AppId | null;
  light: boolean;
  roomPreset: RoomPreset;
  ready: boolean;
  hint: string | null;
};

let state: State = { mode: "room", boot: null, light: false, roomPreset: "late-night", ready: false, hint: null };
const listeners = new Set<() => void>();

// Animated light level: 0 night, 1 lamp on. Read inside the render loop.
export const env = { level: 0 };

// Merges a partial update and notifies subscribers
export function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
//-----------//

// Reads the latest state outside React
export const getState = () => state;

// Subscribes a component to a slice of state
export function useStore<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => pick(state),
    () => pick(state)
  );
}
//-----------//

// Boots the computer, optionally straight into an app
export function bootComputer(app: AppId | null = null) {
  setState({ mode: "os", boot: app, hint: null });
}
//-----------//
