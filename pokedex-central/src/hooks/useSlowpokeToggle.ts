import { useState, useEffect } from "react";

export function useSlowpokeToggle() {
  const [enabled, setEnabled] = useState(() => {
    const stored = localStorage.getItem("slowpoke-enabled");
    // Por defecto activado si no hay nada en localStorage
    return stored !== null ? JSON.parse(stored) : true;
  });

  useEffect(() => {
    const handleStorage = () => {
      const stored = localStorage.getItem("slowpoke-enabled");
      if (stored !== null) setEnabled(JSON.parse(stored));
    };
    
    window.addEventListener("slowpoke-toggle", handleStorage);
    return () => window.removeEventListener("slowpoke-toggle", handleStorage);
  }, []);

  const toggle = () => {
    const newVal = !enabled;
    localStorage.setItem("slowpoke-enabled", JSON.stringify(newVal));
    window.dispatchEvent(new Event("slowpoke-toggle"));
    setEnabled(newVal);
  };

  return { enabled, toggle };
}
