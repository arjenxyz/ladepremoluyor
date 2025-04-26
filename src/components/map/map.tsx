"use client";

import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";

import L, { LatLng, LatLngBounds, LatLngTuple } from "leaflet";
import { FC, useState, useRef, useEffect } from "react";
import { MapContainer, Marker, ScaleControl, TileLayer } from "react-leaflet";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useMapGeographyStore } from "@/lib/mapGeographyStore";
import { useMapEvents } from "@/lib/useMapEvents";
import { UserLocationMarker } from "@/lib/utils";
import TEarthquake from "@/models/earthquake";

import DisplayCoordinates from "./coordinates";
import useUserLocation from "./user-location";
import { List } from "../earthquake/list";
import PopUpContent from "./popup-content";
import EqLoading from "./eq-loading";

const MapEvents = () => {
  useMapEvents();
  return null;
};

interface MapContentProps {
  data: TEarthquake[];
}

export const MapContent: FC<MapContentProps> = ({ data }) => {
  const [map, setMap] = useState<L.Map | null>(null);
  const [isMobileListOpen, setIsMobileListOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [touchStartY, setTouchStartY] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);

  const { location: userLocation, loading } = useUserLocation();
  const { zoom } = useMapGeographyStore();

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetch("/api/eq", { next: { revalidate: 3600 } })
      .finally(() => setIsRefreshing(false));
  };

  const handleListItemClick = (coords: [number, number]) => {
    map?.flyTo(coords, 13, { animate: true, duration: 1 });
    setIsMobileListOpen(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touchY = e.touches[0].clientY;
    const diff = touchY - touchStartY;
    if (diff > 0 && modalRef.current) {
      modalRef.current.style.transform = `translateY(${diff}px)`;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchEndY - touchStartY;
    if (diff > 100) {
      setIsMobileListOpen(false);
    } else if (modalRef.current) {
      modalRef.current.style.transform = "translateY(0)";
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsMobileListOpen(false);
      }
    };

    if (isMobileListOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileListOpen]);

  if (loading) {
    return <EqLoading />;
  }

  const mapBoundaries = new LatLngBounds(
    new LatLng(30.0, 25.0),
    new LatLng(44.0, 45.0)
  );

  const additionalBounds = [
    new LatLng(35.0, 32.0),
    new LatLng(35.0, 38.0),
    new LatLng(33.0, 42.0),
    new LatLng(40.0, 45.0),
    new LatLng(42.0, 45.0),
    new LatLng(43.0, 28.0),
  ];

  additionalBounds.forEach((coord) => {
    mapBoundaries.extend(coord);
  });

  const userLocationIcon = new L.Icon({
    iconUrl: UserLocationMarker,
    iconRetinaUrl: UserLocationMarker,
    iconSize: [36, 36],
    iconAnchor: [14, 14],
  });

  const locationCenter: LatLngTuple = [39.9255, 32.8663];
  const dpr = window.devicePixelRatio;

  return (
    <div className="flex flex-col lg:flex-row w-full h-[calc(100vh-132px)] lg:border-t-1 lg:border-b-1">
      {/* Desktop List */}
      <div className="h-[calc(100vh-132px)] w-130 hidden overflow-auto lg:flex p-4 border-r-1 dark:bg-zinc-900 dark:text-white">
        {map && <List data={data} map={map} />}
      </div>

      {/* Harita Bölümü */}
      <div className="relative overflow-hidden h-full w-full">
        <MapContainer
          center={userLocation || locationCenter}
          zoom={zoom}
          minZoom={7}
          ref={setMap}
          zoomSnap={1}
          zoomDelta={1}
          className="z-1 h-full w-full"
          preferCanvas={true}
          maxBoundsViscosity={1}
          maxBounds={mapBoundaries}
          maxZoom={18}
          placeholder={<EqLoading />}
        >
          <MapEvents />
          <TileLayer url={`https://mt0.google.com/vt/scale=${dpr}&hl=en&x={x}&y={y}&z={z}`} />
          <ScaleControl metric={true} position="bottomleft" imperial={false} />

          {userLocation && (
            <Marker position={userLocation} icon={userLocationIcon} />
          )}

          {data.map((item) => (
            <Marker
              key={item.id}
              position={[item.latitude, item.longitude]}
              icon={L.divIcon({
                className: "custom-icon",
                html: `<div class="marker priority-${item.priority}">${item.magnitude.toFixed(1)}</div>`,
              })}
              zIndexOffset={item.zIndexOffset}
            >
              <PopUpContent item={item} />
            </Marker>
          ))}

          {map && <DisplayCoordinates map={map} />}
        </MapContainer>

        {/* Mobil Liste Modalı */}
        {isMobileListOpen && (
          <>
            <div className="fixed inset-0 z-[999] bg-black/50" />
            <div
              ref={modalRef}
              className="fixed z-[1000] bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 dark:text-white rounded-t-2xl shadow-xl transition-transform duration-300"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full" />
              </div>

              <div className="flex justify-between items-center px-4 pb-3 border-b dark:border-gray-700">
                <h2 className="text-xl font-bold">Deprem Listesi</h2>
                <div className="flex gap-2">
                  <button
                    onClick={handleRefresh}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <RefreshCw className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setIsMobileListOpen(false)}
                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    Kapat
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto max-h-[70vh] px-4 py-2">
                <List
                  data={data}
                  map={map}
                  onItemClick={(item: TEarthquake) =>
                    handleListItemClick([item.latitude, item.longitude])
                  }
                />
              </div>
            </div>
          </>
        )}

        {/* Mobil Liste Butonu */}
        <Button
          onClick={() => setIsMobileListOpen(true)}
          className="fixed lg:hidden bottom-4 right-4 z-[900] rounded-full shadow-lg h-12 w-12"
          size="icon"
          variant="secondary"
        >
          📃
        </Button>

        {/* Yenileme Göstergesi */}
        {isRefreshing && (
          <div className="fixed bottom-20 right-4 z-[1000] bg-white dark:bg-zinc-800 p-3 rounded-lg shadow-lg">
            <EqLoading />
          </div>
        )}
      </div>
    </div>
  );
};
