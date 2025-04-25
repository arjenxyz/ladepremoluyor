"use client";

import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";

import L, { LatLng, LatLngBounds, LatLngTuple } from "leaflet";
import { FC, useState } from "react";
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

  if (loading) {
    return <EqLoading />;
  }

  const mapBoundaries = new LatLngBounds(
    new LatLng(30.0, 25.0),
    new LatLng(44.0, 45.0),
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
      <div className="h-[calc(100vh-132px)] w-130 hidden overflow-auto lg:flex p-4 border-r-1">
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

        {/* Mobil Liste Arayüzü */}
        {isMobileListOpen && (
          <div className="fixed inset-0 z-[1000] bg-black/50 flex items-end">
            <div className="w-full bg-background rounded-t-2xl p-4 max-h-[70vh]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Deprem Listesi</h2>
                <div className="flex gap-2">
                  <Button
                    onClick={handleRefresh}
                    size="icon"
                    variant="ghost"
                    aria-label="Yenile"
                  >
                    <RefreshCw className="h-5 w-5" />
                  </Button>
                  <Button
                    onClick={() => setIsMobileListOpen(false)}
                    variant="ghost"
                  >
                    Kapat
                  </Button>
                </div>
              </div>
              <div className="overflow-y-auto">
                <List 
                  data={data} 
                  map={map}
                  onItemClick={(item: TEarthquake) => 
                    handleListItemClick([item.latitude, item.longitude])
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* Mobil Liste Butonu */}
        <Button
          onClick={() => setIsMobileListOpen(true)}
          className="fixed lg:hidden bottom-4 right-4 z-[999] rounded-full shadow-lg h-12 w-12"
          size="icon"
          variant="secondary"
        >
          📃
        </Button>

        {/* Yenileme Göstergesi */}
        {isRefreshing && (
          <div className="fixed bottom-20 right-4 z-[1000] bg-background p-2 rounded-lg shadow-lg">
            <EqLoading />
          </div>
        )}
      </div>
    </div>
  );
};
