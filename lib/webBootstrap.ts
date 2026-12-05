import { Platform } from "react-native";

/** Inject Archivo + Inter Tight + Leaflet at runtime (Expo `single` web ignores +html). */
export function installWebHead() {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  const add = (id: string, make: () => HTMLElement) => {
    if (document.getElementById(id)) return;
    const el = make();
    el.id = id;
    document.head.appendChild(el);
  };
  add("rb-font", () => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=Inter+Tight:wght@400;500;600;700;800&display=swap";
    return l;
  });
  add("rb-leaflet-css", () => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    return l;
  });
  add("rb-leaflet-js", () => {
    const s = document.createElement("script");
    s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    return s;
  });
  add("rb-base-css", () => {
    const st = document.createElement("style");
    st.innerHTML = `body{font-family:"Inter Tight",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}.leaflet-container{background:#FFF1E9;font-family:inherit}.leaflet-control-attribution{font-size:9px;opacity:.5}`;
    return st;
  });
}
