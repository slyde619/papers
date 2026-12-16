"use client";
import { useRef } from "react";

export function useSubmitLock() {
  const held = useRef(false);
  return {
    acquire() {
      if (held.current) return false;
      held.current = true;
      return true;
    },
    release() {
      held.current = false;
    },
  };
}
