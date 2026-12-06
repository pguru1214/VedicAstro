// Native: no reveal animation (the web version animates content into view).
import React from "react";

export function Reveal({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
