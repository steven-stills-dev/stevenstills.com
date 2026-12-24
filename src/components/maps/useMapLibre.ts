import { useEffect, useRef } from "react";
import type maplibregl from "maplibre-gl";

const MAP_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

/**
 * Create a maplibre map on a container ref with the site's basemap and
 * conventions (no rotate, compact attribution, resize tracking, and the page
 * keeps the wheel and one-finger swipes). The library is 800 KB, so it is
 * fetched as the reader comes near the map. `onLoad` runs once the style is
 * ready, and `onFail` when the library, the basemap or WebGL isn't there.
 * `interactive: false` gives a static preview with no controls.
 */
export function useMapLibre(opts: {
  bounds: [[number, number], [number, number]];
  style?: string;
  interactive?: boolean;
  padding?: number;
  onLoad?: (map: maplibregl.Map, lib: typeof maplibregl) => void;
  onFail?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const cb = useRef(opts);
  cb.current = opts;

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const { bounds, style = MAP_STYLE, interactive = true, padding = 24 } = cb.current;
    let gone = false, ready = false, ro: ResizeObserver | undefined;
    const start = async () => {
      const [{ default: lib }] = await Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]);
      if (gone) return;
      const map = new lib.Map({
        container: box,
        style,
        bounds,
        fitBoundsOptions: { padding },
        attributionControl: false,
        dragRotate: false,
        interactive,
        cooperativeGestures: interactive,
      });
      mapRef.current = map;
      if (interactive) map.addControl(new lib.NavigationControl({ showCompass: false }), "top-left");
      // compact attribution, closed; pre-marking it compact stops maplibre
      // auto-opening it once the style's attributions arrive
      map.addControl(new lib.AttributionControl({ compact: true }), "bottom-right");
      map.getContainer().querySelector(".maplibregl-ctrl-attrib")?.classList.add("maplibregl-compact");
      ro = new ResizeObserver(() => map.resize());
      ro.observe(box);
      map.on("error", () => { if (!ready) cb.current.onFail?.(); });   // a tile that fails later leaves the map standing
      map.on("load", () => {
        ready = true;
        // the style names the seas in the local script, which arrives as loose letters
        for (const id of ["watername_ocean", "watername_sea"]) if (map.getLayer(id)) map.setLayoutProperty(id, "text-field",
          ["match", ["get", "name:en"], "Persian Gulf", "The Gulf", ["coalesce", ["get", "name:en"], ["get", "name"]]]);
        cb.current.onLoad?.(map, lib);
      });
    };
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      start().catch(() => { if (!gone) cb.current.onFail?.(); });
    }, { rootMargin: "800px" });
    near.observe(box);
    return () => {
      gone = true;
      near.disconnect();
      ro?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  return { ref, mapRef };
}
