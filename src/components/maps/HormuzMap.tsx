import { useEffect, useState } from "react";
import type maplibregl from "maplibre-gl";
import { fetchShips, type Ship } from "../../lib/hormuz";
import { token } from "../../lib/format";
import { useMapLibre } from "./useMapLibre";

const GULF: [[number, number], [number, number]] = [[47.5, 22.8], [61.5, 30.4]];
const REFRESH_MS = 60_000;
/** Escape AIS text fields before they go into popup markup. */
const esc = (v: unknown) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]!);

function fc(ships: Ship[]) {
  return {
    type: "FeatureCollection",
    features: ships.map((s) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [s.longitude, s.latitude] },
      properties: { name: s.name ?? "", category: s.ship_category ?? "", tier: s.tier, flag: s.flag ?? "", destination: s.destination ?? "", speed: s.speed ?? 0, zone: s.zone },
    })),
  } as GeoJSON.FeatureCollection;
}

/** Colour the ship layers from the current design tokens. */
function paint(map: maplibregl.Map) {
  if (!map.getLayer("ships-energy")) return;
  map.setPaintProperty("ships-energy", "circle-color", token("--ste-secondary", "#2447F9"));
  map.setPaintProperty("ships-energy", "circle-stroke-color", token("--ste-midnight", "#0A0E1A"));
  map.setPaintProperty("ships-other", "circle-color", token("--ste-dusk", "#5E6779"));
}

/** Load the latest positions and say whether they came, or nothing while the map itself isn't up; on failure the last ones stay on the map. */
async function refresh(map: maplibregl.Map) {
  const src = map.getSource("ships") as maplibregl.GeoJSONSource | undefined;
  if (!src) return;
  try { src.setData(fc(await fetchShips())); return true; } catch { return false; }
}

/** Live vessel map of the Strait of Hormuz. Oil tankers and LNG carriers carry the
 *  secondary accent; chemical and other tankers are muted. Refreshes every minute. */
export default function HormuzMap({ preview = false }: { preview?: boolean }) {
  const [down, setDown] = useState("");
  const show = (came?: boolean) => { if (came !== undefined) setDown(came ? "" : "The live positions aren't loading just now."); };
  const { ref, mapRef } = useMapLibre({
    bounds: GULF,
    interactive: !preview,
    onFail: () => setDown("The map isn't loading just now."),
    onLoad: (map, lib) => {
      map.addSource("ships", { type: "geojson", data: fc([]) });
      map.addLayer({
        id: "ships-other", type: "circle", source: "ships",
        filter: ["==", ["get", "tier"], "chemical"],
        paint: { "circle-radius": 2.2, "circle-opacity": 0.55 },
      });
      map.addLayer({
        id: "ships-energy", type: "circle", source: "ships",
        filter: ["!=", ["get", "tier"], "chemical"],
        paint: { "circle-radius": ["case", ["==", ["get", "tier"], "lng"], 6, 4.5], "circle-stroke-width": 1.2 },
      });
      paint(map);
      const strait = document.createElement("span");
      strait.className = "map-name"; strait.textContent = "Strait of Hormuz";
      const narrow = map.getContainer().clientWidth < 290;   // no room beside the strait, so its name goes over it
      new lib.Marker({ element: strait, anchor: narrow ? "bottom" : "left", offset: narrow ? [0, -8] : [8, 0] }).setLngLat([56.5, 26.6]).addTo(map);
      for (const id of preview ? [] : ["ships-energy", "ships-other"]) {
        map.on("mouseenter", id, () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", id, () => (map.getCanvas().style.cursor = ""));
        map.on("click", id, (e) => {
          const f = e.features?.[0]; if (!f) return;
          const p = f.properties as Record<string, string | number>;
          const el = document.createElement("div");
          el.className = "map-card";
          el.innerHTML =
            `<div class="n">${esc(p.name || "Unnamed vessel")}</div>` +
            `<div class="r"><span>Type</span><b>${esc(p.category || "–")}</b></div>` +
            `<div class="r"><span>Flag</span><b>${esc(p.flag || "–")}</b></div>` +
            `<div class="r"><span>Destination</span><b>${esc(p.destination || "–")}</b></div>` +
            `<div class="r"><span>Speed</span><b>${Number(p.speed).toFixed(1)} kn</b></div>`;
          new lib.Popup({ closeButton: false, offset: 12, className: "map-popup", maxWidth: "260px" })
            .setLngLat((f.geometry as GeoJSON.Point).coordinates as [number, number]).setDOMContent(el).addTo(map);
        });
      }
      refresh(map).then(show);
    },
  });

  useEffect(() => {
    const timer = window.setInterval(() => { if (mapRef.current) refresh(mapRef.current).then(show); }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [mapRef]);

  return (
    <div className="mapwrap">
      <div ref={ref} style={{ width: "100%", height: "100%" }} />
      {down && !preview && <p className="map-down" role="status">{down}</p>}
      {!preview && <a className="map-link" href="https://hormuz.stevenstills.com" target="_blank" rel="noopener">Open the live tracker ↗</a>}
    </div>
  );
}
