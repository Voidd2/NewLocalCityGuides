"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, Map as MapLibreInstance } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { haversineMeters, type GeoPoint } from "@/lib/route-engine";

export interface MapPin {
  id: string;
  name: string;
  category: string;
  kind: "location" | "spot";
  lat: number;
  lng: number;
  icon?: string;
}

const PIN_SOURCE = "ylcg-pins";
const ROUTE_SOURCE = "ylcg-route";
const USER_SOURCE = "ylcg-user";

// Turbopack cannot currently serve MapLibre's split worker bundle reliably.
// The predev/prebuild script copies both worker modules to this stable URL.
maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

export function MapLibreMap({
  pins,
  selectedId,
  onSelectPin,
  routeCoordinates = [],
  userLocation = null,
}: {
  pins: MapPin[];
  selectedId: string | null;
  onSelectPin: (id: string) => void;
  routeCoordinates?: GeoPoint[];
  userLocation?: GeoPoint | null;
}) {
  const t = useTranslations("common");
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreInstance | null>(null);
  const selectRef = useRef(onSelectPin);
  const [mapStatus, setMapStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    selectRef.current = onSelectPin;
  }, [onSelectPin]);

  const pointData = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: pins.map((pin) => ({
        type: "Feature" as const,
        geometry: { type: "Point" as const, coordinates: [pin.lng, pin.lat] },
        properties: {
          id: pin.id,
          name: pin.name,
          category: pin.category,
          kind: pin.kind,
          selected: pin.id === selectedId ? 1 : 0,
          icon: pin.icon ?? "",
        },
      })),
    }),
    [pins, selectedId],
  );

  const routeData = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features:
        routeCoordinates.length >= 2
          ? [
              {
                type: "Feature" as const,
                geometry: {
                  type: "LineString" as const,
                  coordinates: routeCoordinates.map((point) => [point.lng, point.lat]),
                },
                properties: {},
              },
            ]
          : [],
    }),
    [routeCoordinates],
  );

  const userData = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: userLocation
        ? [
            {
              type: "Feature" as const,
              geometry: { type: "Point" as const, coordinates: [userLocation.lng, userLocation.lat] },
              properties: {},
            },
          ]
        : [],
    }),
    [userLocation],
  );

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let map: MapLibreInstance;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [4.4909, 52.1596],
        zoom: 14.6,
        attributionControl: { compact: true },
      });
    } catch {
      const frame = requestAnimationFrame(() => setMapStatus("error"));
      return () => cancelAnimationFrame(frame);
    }
    const timeout = setTimeout(() => setMapStatus("error"), 14000);
    // Leave space between consecutive numbers and keep controls clear of the old town.
    const denseRoute = routeCoordinates.length > 0 && pins.length >= 10;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), denseRoute ? "top-right" : "bottom-right");

    map.on("error", () => {
      if (!map.isStyleLoaded()) setMapStatus((current) => (current === "loading" ? "error" : current));
    });

    map.on("load", () => {
      clearTimeout(timeout);
      setMapStatus("ready");
      map.addSource(PIN_SOURCE, {
        type: "geojson",
        data: pointData,
        cluster: routeCoordinates.length === 0,
        clusterMaxZoom: 15,
        clusterRadius: 35,
      });
      map.addLayer({
        id: "ylcg-clusters",
        type: "circle",
        source: PIN_SOURCE,
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#163732",
          "circle-radius": ["step", ["get", "point_count"], 18, 10, 24, 30, 30],
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 3,
        },
      });
      map.addLayer({
        id: "ylcg-cluster-count",
        type: "symbol",
        source: PIN_SOURCE,
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 12,
        },
        paint: { "text-color": "#ffffff" },
      });
      map.addLayer({
        id: "ylcg-points",
        type: "circle",
        source: PIN_SOURCE,
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": [
            "case",
            ["==", ["get", "selected"], 1],
            "#e45227",
            ["==", ["get", "kind"], "spot"],
            "#E55E00",
            "#163732",
          ],
          "circle-radius": [
            "case",
            ["==", ["get", "selected"], 1],
            17,
            routeCoordinates.length ? ["case", [">", ["length", ["get", "icon"]], 2], 16, denseRoute ? 10 : 11] : 8,
          ],
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": denseRoute ? 2 : 3,
        },
      });
      map.addLayer({
        id: "ylcg-point-icons",
        type: "symbol",
        source: PIN_SOURCE,
        filter: ["!", ["has", "point_count"]],
        layout: {
          "text-field": ["get", "icon"],
          "text-size": denseRoute ? 11 : routeCoordinates.length ? 12 : 15,
          "text-font": ["Noto Sans Regular"],
          "text-allow-overlap": true,
          "text-ignore-placement": true,
        },
        paint: routeCoordinates.length
          ? { "text-color": "#ffffff", "text-halo-width": 0.4, "text-halo-color": "#ffffff" }
          : {},
      });
      map.addSource(ROUTE_SOURCE, { type: "geojson", data: routeData });
      map.addLayer({
        id: "ylcg-route-outline",
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#ffffff", "line-width": 8, "line-opacity": 0.9 },
      });
      map.addLayer({
        id: "ylcg-route-line",
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#e45227", "line-width": 5, "line-opacity": 0.9 },
      });
      map.moveLayer("ylcg-route-outline", "ylcg-clusters");
      map.moveLayer("ylcg-route-line", "ylcg-clusters");
      map.addSource(USER_SOURCE, { type: "geojson", data: userData });
      map.addLayer({
        id: "ylcg-user-halo",
        type: "circle",
        source: USER_SOURCE,
        paint: { "circle-color": "#3B82F6", "circle-radius": 16, "circle-opacity": 0.2 },
      });
      map.addLayer({
        id: "ylcg-user-point",
        type: "circle",
        source: USER_SOURCE,
        paint: {
          "circle-color": "#2563EB",
          "circle-radius": 7,
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 3,
        },
      });

      map.on("click", "ylcg-clusters", async (event) => {
        const feature = map.queryRenderedFeatures(event.point, { layers: ["ylcg-clusters"] })[0];
        const clusterId = Number(feature?.properties?.cluster_id);
        const coordinates =
          feature?.geometry.type === "Point" ? (feature.geometry.coordinates as [number, number]) : null;
        if (!coordinates || Number.isNaN(clusterId)) return;
        const source = map.getSource(PIN_SOURCE) as GeoJSONSource;
        const zoom = await source.getClusterExpansionZoom(clusterId).catch(() => null);
        if (zoom === null || !mapRef.current) return;
        map.easeTo({ center: coordinates, zoom });
      });
      map.on("click", "ylcg-points", (event) => {
        const id = event.features?.[0]?.properties?.id;
        if (typeof id === "string") selectRef.current(id);
      });
      for (const layer of ["ylcg-clusters", "ylcg-points", "ylcg-point-icons"]) {
        map.on("mouseenter", layer, () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", layer, () => {
          map.getCanvas().style.cursor = "";
        });
      }

      const coordinates = pins.map((pin) => [pin.lng, pin.lat] as [number, number]);
      // Keep the old town legible on a phone even with distant sights in the index.
      if (coordinates.length > 0 && (routeCoordinates.length || coordinates.length < 20)) {
        const bounds = [...coordinates, ...routeCoordinates.map((p) => [p.lng, p.lat] as [number, number])].reduce(
          (value, coordinate) => value.extend(coordinate),
          new maplibregl.LngLatBounds(coordinates[0], coordinates[0]),
        );
        map.fitBounds(bounds, {
          padding: routeCoordinates.length
            ? { left: denseRoute ? 20 : 29, right: denseRoute ? 60 : 74, top: 28, bottom: 61 }
            : 48,
          maxZoom: 16,
          duration: 0,
        });
      }
    });

    mapRef.current = map;
    return () => {
      clearTimeout(timeout);
      map.remove();
      mapRef.current = null;
    };
    // Initial map setup intentionally runs once; sources are updated below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapStatus !== "ready") return;
    (map.getSource(PIN_SOURCE) as GeoJSONSource | undefined)?.setData(pointData);
  }, [pointData, mapStatus]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapStatus !== "ready") return;
    (map.getSource(ROUTE_SOURCE) as GeoJSONSource | undefined)?.setData(routeData);
  }, [routeData, mapStatus]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapStatus !== "ready") return;
    (map.getSource(USER_SOURCE) as GeoJSONSource | undefined)?.setData(userData);
  }, [userData, mapStatus]);

  const focused = pins.find((pin) => pin.id === selectedId);
  const lat = focused?.lat;
  const lng = focused?.lng;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapStatus !== "ready" || lat === undefined || lng === undefined) return;
    map.easeTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 16) });
  }, [lat, lng, mapStatus]);

  // Centre on a new local fix once. Subsequent GPS updates must leave manual panning alone.
  const centred = useRef(false);
  useEffect(() => {
    if (!userLocation) {
      centred.current = false;
      return;
    }
    if (centred.current || mapStatus !== "ready" || selectedId || routeCoordinates.length) return;
    centred.current = true;
    const distance = haversineMeters({ lng: 4.4909, lat: 52.1596 }, userLocation);
    if (distance < 7000) mapRef.current?.easeTo({ center: [userLocation.lng, userLocation.lat], zoom: 15.5 });
  }, [mapStatus, userLocation, selectedId, routeCoordinates.length]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-gray-100">
      <div ref={containerRef} role="region" className="h-full w-full" aria-label={t("interactiveMapLabel")} />

      {mapStatus === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gray-100 text-sm font-medium text-gray-500">
          {t("loadingMap")}
        </div>
      )}

      {mapStatus === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white p-6 text-center">
          <p className="font-bold text-navy-800">{t("mapLoadError")}</p>
          <p className="max-w-sm text-sm text-gray-500">{t("mapLoadErrorDesc")}</p>
          <a
            href="https://www.openstreetmap.org/#map=15/52.1596/4.4909"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white"
          >
            {t("openFallbackMap")}
          </a>
        </div>
      )}
    </div>
  );
}
