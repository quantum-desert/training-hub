// Follows the device until the Light theme box is used, then remembers the choice.
// app/index.html applies the same rule inline before first paint.
import { useEffect, useState } from "react";
import { load, save } from "./store.js";

const query = window.matchMedia("(prefers-color-scheme: dark)");

export function useTheme() {
  const [choice, setChoice] = useState(() => load("theme", null));
  const [systemDark, setSystemDark] = useState(query.matches);
  useEffect(() => {
    const on = (e) => setSystemDark(e.matches);
    query.addEventListener("change", on);
    return () => query.removeEventListener("change", on);
  }, []);

  const light = choice ? choice === "light" : !systemDark;
  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]').content = light ? "#f1f5f9" : "#0b1220";
  }, [light]);

  return [light, (on) => { const c = on ? "light" : "dark"; setChoice(c); save("theme", c); }];
}
