"use client";

import Cursor from "@/components/ui/cursor";
import useHasMouse from "@/hooks/use-has-mouse";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export function SiteCursor() {
  const hasMouse = useHasMouse();
  const reducedMotion = useReducedMotion();

  if (!hasMouse || reducedMotion) {
    return null;
  }

  return <Cursor />;
}
