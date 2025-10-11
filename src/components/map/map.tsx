"use client";

import "leaflet-defaulticon-compatibility";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";

import L, { LatLng, LatLngBounds, LatLngTuple } from "leaflet";
import { FC, useState, useRef, useEffect } from "react";
import { MapContainer, Marker, ScaleControl, TileLayer } from "react-leaflet";
import { RefreshCw, X, ChevronUp, Filter } from "lucide-react";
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
  const [modalHeight, setModalHeight] = useState<'half' | 'full'>('half');
  const [isDragging, setIsDragging] = useState(false);
  const [translateY, setTranslateY] = useState(0);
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
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    const touchY = e.touches[0].clientY;
    const diff = touchY - touchStartY;
    
    if (diff > 0) {
      setTranslateY(diff);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    
    if (translateY > 150) {
      setIsMobileListOpen(false);
      setTranslateY(0);
    } else if (translateY > 50) {
      if (modalHeight === 'full') {
        setModalHeight('half');
      } else {
        setIsMobileListOpen(false);
      }
      setTranslateY(0);
    } else {
      setTranslateY(0);
    }
  };

  const toggleModalHeight = () => {
    setModalHeight(prev => prev === 'half' ? 'full' : 'half');
  };

  const closeModal = () => {
    setIsMobileListOpen(false);
    setModalHeight('half');
    setTranslateY(0);
  };

  useEffect(() => {
    if (isMobileListOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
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

  const heightClass = modalHeight === 'full' ? 'h-[90vh]' : 'h-[60vh]';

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
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
              onClick={closeModal}
            />
            
            {/* Modal */}
            <div
              ref={modalRef}
              className={`fixed z-[1000] bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 dark:text-white rounded-t-3xl shadow-2xl ${heightClass}`}
              style={{ 
                transform: isDragging ? `translateY(${translateY}px)` : 'translateY(0)',
                transition: isDragging ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              {/* Sürükleme Alanı */}
              <div 
                className="flex flex-col items-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full mb-2" />
                <button
                  onClick={toggleModalHeight}
                  className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"
                >
                  <ChevronUp className={`h-3 w-3 transition-transform ${modalHeight === 'full' ? 'rotate-180' : ''}`} />
                  {modalHeight === 'half' ? 'Genişlet' : 'Küçült'}
                </button>
              </div>

              {/* Başlık Alanı */}
              <div className="flex justify-between items-center px-4 py-3 border-b dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold">Depremler</h2>
                    <span className="text-xs font-semibold bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                      {data.length}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Yenile"
                  >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                  </button>
                  
                  <button
                    onClick={closeModal}
                    className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                    aria-label="Kapat"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Liste İçeriği */}
              <div 
                className="overflow-y-auto overscroll-contain px-2 py-2"
                style={{ 
                  height: modalHeight === 'full' ? 'calc(90vh - 100px)' : 'calc(60vh - 100px)',
                }}
              >
                {data.length > 0 ? (
                  <List
                    data={data}
                    map={map}
                    onItemClick={(item: TEarthquake) =>
                      handleListItemClick([item.latitude, item.longitude])
                    }
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                    <p className="text-sm">Deprem verisi bulunamadı</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* Mobil Liste Açma Butonu */}
        <button
          onClick={() => setIsMobileListOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 z-[900] h-16 w-16 rounded-2xl bg-white dark:bg-zinc-800 shadow-2xl hover:shadow-xl transition-all hover:scale-105 active:scale-95 border-2 border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-0.5"
        >
          <span className="text-2xl">📋</span>
          <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300 px-1.5 py-0.5 rounded-full -mt-1">
            {data.length}
          </span>
        </button>

        {/* Yenileme Göstergesi */}
        {isRefreshing && (
          <div className="fixed bottom-28 right-6 z-[1000] bg-white dark:bg-zinc-800 px-4 py-3 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 flex items-center gap-3">
            <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
            <span className="text-sm font-medium">Güncelleniyor...</span>
          </div>
        )}
      </div>
    </div>
  );
};
