"use client";

import { useEffect, useState } from "react";

let signedInAt = -Infinity;

export function markSignIn() {
  signedInAt = performance.now();
}

export function SignInReveal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const recentSignIn = performance.now() - signedInAt < 30_000;
    signedInAt = -Infinity;
    if (recentSignIn && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
    }
  }, []);

  return visible ? (
    <div className="sign-in-reveal" aria-hidden="true" onAnimationEnd={() => setVisible(false)} />
  ) : null;
}
