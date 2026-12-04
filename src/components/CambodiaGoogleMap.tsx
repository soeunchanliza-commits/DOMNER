/// <reference types="google.maps" />
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { DESTINATIONS } from "../data/cambodia";
import { ArrowRightIcon, MapPinIcon, SearchIcon } from "./DomnerIcons";

const GMP_ATTRIBUTION_IDS = ["gmp_mcp_codeassist_v1_aistudio"];

export interface ResolvedMapPlace {
  id: string;
  destinationId?: string;
  name: string;
  khmerName?: string;
  address: string;
  position: google.maps.LatLngLiteral;
  rating?: number;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("OverQuotaMapError") ||
    msg.includes("429")
  );
}

function CambodiaRouteLayer({
  origin,
  destination,
  onRouteInfo,
}: {
  origin: google.maps.LatLngLiteral | null;
  destination: google.maps.LatLngLiteral | null;
  onRouteInfo: (info: { distanceKm: string; durationText: string } | null) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;
  } | null>(null);

  const originLat = origin?.lat;
  const originLng = origin?.lng;
  const destLat = destination?.lat;
  const destLng = destination?.lng;

  useEffect(() => {
    if (
      !routesLib ||
      !map ||
      originLat === undefined ||
      originLng === undefined ||
      destLat === undefined ||
      destLng === undefined
    ) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      onRouteInfo(null);
      return;
    }

    const requestKey = `${originLat},${originLng}->${destLat},${destLng}:DRIVING`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    let activePromise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      activePromise = routesLib.Route.computeRoutes({
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode: "DRIVING",
        fields: ["path", "distanceMeters", "durationMillis", "viewport"],
      });
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then((res) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        const route = res?.routes?.[0];
        if (!route) {
          onRouteInfo(null);
          return;
        }

        const newPolylines = route.createPolylines();
        newPolylines.forEach((poly) => {
          poly.setOptions({
            strokeColor: "#173D2D",
            strokeOpacity: 0.9,
            strokeWeight: 5,
          });
          poly.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (route.viewport) {
          map.fitBounds(route.viewport);
        }

        const km = route.distanceMeters
          ? `${Math.round(route.distanceMeters / 1000)} km`
          : "—";
        const minsTotal = route.durationMillis
          ? Math.round(route.durationMillis / 60000)
          : 0;
        const hrs = Math.floor(minsTotal / 60);
        const mins = minsTotal % 60;
        const durationText =
          hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;
        onRouteInfo({ distanceKm: km, durationText });
      })
      .catch((err) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
        onRouteInfo(null);
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originLat, originLng, destLat, destLng, onRouteInfo]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function DestinationMarker({
  place,
  selected,
  onSelect,
}: {
  place: ResolvedMapPlace;
  selected: boolean;
  onSelect: (
    place: ResolvedMapPlace,
    marker: google.maps.marker.AdvancedMarkerElement
  ) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={place.position}
      title={place.name}
      zIndex={selected ? 1000 : 10}
      onClick={() => {
        if (marker) onSelect(place, marker);
      }}
    >
      <Pin
        background={selected ? "#C28E3A" : "#173D2D"}
        borderColor="#FBF9F5"
        glyphColor="#FBF9F5"
      />
    </AdvancedMarker>
  );
}

let cachedSeedPlaces: ResolvedMapPlace[] | null = null;

function CambodiaMapContent({
  focusDestinationId,
  onOpenDestination,
  onAddPlaceToPlan,
}: {
  focusDestinationId?: string;
  onOpenDestination: (id: string) => void;
  onAddPlaceToPlan?: (place: ResolvedMapPlace) => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const loadingStatus = useApiLoadingStatus();

  const [places, setPlaces] = useState<ResolvedMapPlace[]>(
    () => cachedSeedPlaces ?? []
  );
  const [selectedPlace, setSelectedPlace] = useState<ResolvedMapPlace | null>(
    null
  );
  const [selectedMarker, setSelectedMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [routeOriginId, setRouteOriginId] = useState<string>(() => {
    if (!cachedSeedPlaces) return "";
    return (
      cachedSeedPlaces.find((p) => p.destinationId === "phnom-penh")?.id ?? ""
    );
  });
  const [routeDestId, setRouteDestId] = useState<string>(() => {
    if (!cachedSeedPlaces) return "";
    return (
      cachedSeedPlaces.find((p) => p.destinationId === "siem-reap")?.id ?? ""
    );
  });
  const [routeInfo, setRouteInfo] = useState<{
    distanceKm: string;
    durationText: string;
  } | null>(null);

  const didFitBoundsRef = useRef(false);

  // Resolve DOMNER's Cambodia destinations live via Places API (New)
  useEffect(() => {
    if (!placesLib || cachedSeedPlaces) return;

    let cancelled = false;
    const resolveDestinations = async () => {
      try {
        const queries = DESTINATIONS.map(async (dest) => {
          const { places: found } = await placesLib.Place.searchByText({
            textQuery: `${dest.name}, Cambodia`,
            fields: ["id", "displayName", "formattedAddress", "location"],
            region: "KH",
            maxResultCount: 1,
          });
          const top = found?.[0];
          if (!top?.location) return null;
          return {
            id: top.id ?? dest.id,
            destinationId: dest.id,
            name: top.displayName ?? dest.name,
            khmerName: dest.khmerName,
            address: top.formattedAddress ?? dest.regionLabel,
            position: {
              lat: top.location.lat(),
              lng: top.location.lng(),
            },
          } as ResolvedMapPlace;
        });

        const settled = (await Promise.all(queries)).filter(
          (item): item is ResolvedMapPlace => Boolean(item)
        );
        if (!cancelled && settled.length > 0) {
          cachedSeedPlaces = settled;
          setPlaces(settled);
          const pp = settled.find((p) => p.destinationId === "phnom-penh");
          const sr = settled.find((p) => p.destinationId === "siem-reap");
          if (pp && sr) {
            setRouteOriginId(pp.id);
            setRouteDestId(sr.id);
          }
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
      }
    };

    void resolveDestinations();
    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  // Fit bounds once both map and destination pins are ready
  useEffect(() => {
    if (!map || places.length === 0 || didFitBoundsRef.current) return;
    didFitBoundsRef.current = true;
    const bounds = new google.maps.LatLngBounds();
    places.forEach((p) => bounds.extend(p.position));
    map.fitBounds(bounds, 48);
  }, [map, places]);

  // Focus destination if parent specifies one
  useEffect(() => {
    if (!focusDestinationId || !map || places.length === 0) return;
    const match = places.find((p) => p.destinationId === focusDestinationId);
    if (match) {
      map.panTo(match.position);
      map.setZoom(10);
      setSelectedPlace(match);
    }
  }, [focusDestinationId, map, places]);

  const handleMarkerClick = useCallback(
    (
      place: ResolvedMapPlace,
      marker: google.maps.marker.AdvancedMarkerElement
    ) => {
      setSelectedPlace(place);
      setSelectedMarker(marker);
    },
    []
  );

  const handlePlaceSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q || !placesLib) return;
    setIsSearching(true);
    setSearchError("");
    try {
      const { places: found } = await placesLib.Place.searchByText({
        textQuery: `${q}, Cambodia`,
        fields: ["id", "displayName", "formattedAddress", "location", "rating"],
        region: "KH",
        maxResultCount: 4,
      });
      const mapped: ResolvedMapPlace[] = (found ?? [])
        .filter((p) => Boolean(p.location))
        .map((p, idx) => ({
          id: p.id ?? `search-${idx}-${Date.now()}`,
          name: p.displayName ?? q,
          address: p.formattedAddress ?? "Cambodia",
          position: {
            lat: p.location!.lat(),
            lng: p.location!.lng(),
          },
          rating: typeof p.rating === "number" ? p.rating : undefined,
        }));

      if (mapped.length === 0) {
        setSearchError(`No Cambodia places found for "${q}".`);
      } else {
        setPlaces((prev) => {
          const existingIds = new Set(prev.map((x) => x.id));
          const merged = [...prev];
          mapped.forEach((m) => {
            if (!existingIds.has(m.id)) merged.push(m);
          });
          return merged;
        });
        setSelectedPlace(mapped[0]);
        if (map) {
          map.panTo(mapped[0].position);
          map.setZoom(12);
        }
      }
    } catch (err) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
      }
      setSearchError("Unable to search places right now.");
    } finally {
      setIsSearching(false);
    }
  };

  const originPlace = places.find((p) => p.id === routeOriginId) ?? null;
  const destPlace = places.find((p) => p.id === routeDestId) ?? null;

  return (
    <div className="bg-[#FBF9F5] border border-[#173D2D]/14 rounded-lg overflow-hidden">
      {/* Top Toolbar: Live Places Search & Route Selector */}
      <div className="p-4 border-b border-[#173D2D]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <form
          onSubmit={handlePlaceSearch}
          className="flex items-center gap-2 flex-1 max-w-md"
        >
          <div className="relative flex-1">
            <SearchIcon
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#556159] pointer-events-none"
            />
            <label htmlFor="gmp-place-search" className="sr-only">
              Search places in Cambodia on Google Maps
            </label>
            <input
              id="gmp-place-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search temples, cafes, beaches in Cambodia..."
              className="w-full h-9 pl-9 pr-3 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-xs sm:text-sm text-[#1A241E]"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !placesLib}
            className="h-9 px-3.5 rounded-md bg-[#173D2D] text-[#FBF9F5] text-xs font-semibold hover:bg-[#102D21] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSearching ? "Finding..." : "Find"}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[#556159]">Route:</span>
          <select
            aria-label="Route origin"
            value={routeOriginId}
            onChange={(e) => setRouteOriginId(e.target.value)}
            className="h-9 px-2.5 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-xs text-[#1A241E]"
          >
            <option value="">Select start</option>
            {places.map((p) => (
              <option key={`orig-${p.id}`} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <ArrowRightIcon size={14} className="text-[#556159]" />
          <select
            aria-label="Route destination"
            value={routeDestId}
            onChange={(e) => setRouteDestId(e.target.value)}
            className="h-9 px-2.5 bg-[#F7F5F0] border border-[#173D2D]/18 rounded-md text-xs text-[#1A241E]"
          >
            <option value="">Select destination</option>
            {places.map((p) => (
              <option key={`dest-${p.id}`} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {routeInfo && (
            <span className="ml-1 font-semibold text-[#173D2D] tabular-nums">
              {routeInfo.distanceKm} · {routeInfo.durationText}
            </span>
          )}
        </div>
      </div>

      {searchError && (
        <div className="px-4 py-2 bg-[#F7F5F0] border-b border-[#173D2D]/10 text-xs text-[#9A3412]">
          {searchError}
        </div>
      )}

      {/* Map Canvas Container with explicit height (CF2) */}
      <div className="relative w-full h-[380px] sm:h-[440px] bg-[#E8E5DC]">
        {loadingStatus === APILoadingStatus.FAILED ||
        loadingStatus === APILoadingStatus.AUTH_FAILURE ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <MapPinIcon size={28} className="text-[#173D2D]" />
            <p className="mt-2 font-editorial text-lg text-[#173D2D]">
              Google Maps could not be initialized
            </p>
            <p className="mt-1 text-xs text-[#556159] max-w-md">
              Check your network connection or Google Maps API key configuration.
            </p>
          </div>
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{ lat: 12.15, lng: 104.7 }}
            defaultZoom={7}
            gestureHandling="greedy"
            internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
            style={{ width: "100%", height: "100%" }}
          >
            {places.map((place) => (
              <DestinationMarker
                key={place.id}
                place={place}
                selected={selectedPlace?.id === place.id}
                onSelect={handleMarkerClick}
              />
            ))}

            {selectedPlace && selectedMarker && (
              <InfoWindow
                anchor={selectedMarker}
                onCloseClick={() => setSelectedPlace(null)}
              >
                <div className="p-1 max-w-[230px] text-[#1A241E]">
                  <div className="font-semibold text-sm text-[#173D2D]">
                    {selectedPlace.name}
                    {selectedPlace.khmerName && (
                      <span className="font-khmer font-normal text-xs text-[#556159] ml-1.5">
                        {selectedPlace.khmerName}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#556159]">
                    {selectedPlace.address}
                  </p>
                  {typeof selectedPlace.rating === "number" && (
                    <p className="mt-1 text-xs font-medium text-[#173D2D] tabular-nums">
                      Rating: {selectedPlace.rating.toFixed(1)} / 5
                    </p>
                  )}
                  <div className="mt-2.5 flex items-center gap-2">
                    {selectedPlace.destinationId && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenDestination(selectedPlace.destinationId!)
                        }
                        className="px-2.5 py-1 rounded bg-[#173D2D] text-[#FBF9F5] text-[11px] font-semibold cursor-pointer"
                      >
                        Details
                      </button>
                    )}
                    {onAddPlaceToPlan && (
                      <button
                        type="button"
                        onClick={() => onAddPlaceToPlan(selectedPlace)}
                        className="px-2.5 py-1 rounded border border-[#173D2D]/25 text-[#173D2D] text-[11px] font-semibold cursor-pointer"
                      >
                        + Trip Plan
                      </button>
                    )}
                  </div>
                </div>
              </InfoWindow>
            )}

            <CambodiaRouteLayer
              origin={originPlace?.position ?? null}
              destination={destPlace?.position ?? null}
              onRouteInfo={setRouteInfo}
            />
          </GoogleMap>
        )}
      </div>

      {/* Quick Destination Pin Strip */}
      {places.length > 0 && (
        <div className="px-4 py-3 bg-[#F7F5F0] border-t border-[#173D2D]/10 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#556159] shrink-0">
            Pins:
          </span>
          {places.map((p) => (
            <button
              key={`chip-${p.id}`}
              type="button"
              onClick={() => {
                setSelectedPlace(p);
                if (map) {
                  map.panTo(p.position);
                  map.setZoom(11);
                }
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedPlace?.id === p.id
                  ? "bg-[#173D2D] text-[#FBF9F5]"
                  : "bg-[#FBF9F5] border border-[#173D2D]/14 text-[#173D2D] hover:bg-[#173D2D]/6"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CambodiaGoogleMap({
  focusDestinationId,
  onOpenDestination,
  onAddPlaceToPlan,
}: {
  focusDestinationId?: string;
  onOpenDestination: (id: string) => void;
  onAddPlaceToPlan?: (place: ResolvedMapPlace) => void;
}) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";

  if (!apiKey) {
    return (
      <div className="p-6 bg-[#FBF9F5] border border-[#173D2D]/15 rounded-lg text-center">
        <MapPinIcon size={26} className="mx-auto text-[#173D2D]" />
        <h3 className="mt-2 font-editorial text-lg font-medium text-[#173D2D]">
          Google Maps key not configured
        </h3>
        <p className="mt-1 text-xs text-[#556159]">
          Add <code>VITE_GOOGLE_MAPS_API_KEY</code> in Settings &gt; Secrets to
          enable the interactive Cambodia map.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="en"
      region="KH"
      libraries={["places", "routes", "marker"]}
    >
      <CambodiaMapContent
        focusDestinationId={focusDestinationId}
        onOpenDestination={onOpenDestination}
        onAddPlaceToPlan={onAddPlaceToPlan}
      />
    </APIProvider>
  );
}
