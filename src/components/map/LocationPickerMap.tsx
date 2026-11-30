import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { CityData } from '@/types/city';
import { cityService } from '@/services/cityService';
import { createCustomMarkerIcon } from '@/utils/leafletSetup';
import { MapPin, AlertTriangle, CheckCircle, Navigation, Info } from 'lucide-react';
import { Button } from '@/components/common/Button';

interface LocationPickerMapProps {
  currentCity: CityData;
  initialLat: number;
  initialLng: number;
  onLocationChange: (loc: {
    lat: number;
    lng: number;
    addressHint?: string;
    isInsideCity: boolean;
    warning?: string;
  }) => void;
  className?: string;
}

// Inner helper that listens for map clicks and updates coordinates
const ClickHandler: React.FC<{
  onMapClick: (lat: number, lng: number) => void;
}> = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const MapPanController: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.panTo(center, { animate: true });
  }, [center, map]);
  return null;
};

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
  currentCity,
  initialLat,
  initialLng,
  onLocationChange,
  className = 'h-[360px] w-full',
}) => {
  const [position, setPosition] = useState<[number, number]>([initialLat, initialLng]);
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    warningMessage?: string;
    distanceKmEstimated?: number;
  }>({ isValid: true });

  const tileServer =
    import.meta.env.VITE_MAP_TILE_SERVER || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const markerIcon = createCustomMarkerIcon(
    validationResult.isValid ? '#02589f' : '#dc2626',
    '!',
    true
  );

  const checkAndSetPosition = (lat: number, lng: number) => {
    const roundedLat = parseFloat(lat.toFixed(6));
    const roundedLng = parseFloat(lng.toFixed(6));
    setPosition([roundedLat, roundedLng]);

    const check = cityService.isLocationWithinCity(roundedLat, roundedLng, currentCity);
    setValidationResult(check);

    onLocationChange({
      lat: roundedLat,
      lng: roundedLng,
      isInsideCity: check.isValid,
      warning: check.warningMessage,
      addressHint: `Near Lat: ${roundedLat}, Lng: ${roundedLng} (${currentCity.name})`,
    });

    // Verify against backend boundary validation API
    cityService.validateProblemLocation(currentCity.id, roundedLat, roundedLng).then((backendCheck) => {
      if (backendCheck) {
        setValidationResult(backendCheck);
        onLocationChange({
          lat: roundedLat,
          lng: roundedLng,
          isInsideCity: backendCheck.isValid,
          warning: backendCheck.warningMessage,
          addressHint: `Near Lat: ${roundedLat}, Lng: ${roundedLng} (${currentCity.name})`,
        });
      }
    });
  };

  useEffect(() => {
    checkAndSetPosition(initialLat, initialLng);
  }, [currentCity]);

  const handleUseGps = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          checkAndSetPosition(pos.coords.latitude, pos.coords.longitude);
        },
        (err) => {
          console.warn('GPS error in picker', err);
        }
      );
    }
  };

  return (
    <div className="space-y-2">
      <div className={`relative rounded-xl overflow-hidden border ${validationResult.isValid ? 'border-slate-300 dark:border-slate-700' : 'border-rose-400 dark:border-rose-800'} ${className}`}>
        <MapContainer
          center={position}
          zoom={14}
          scrollWheelZoom={true}
          className="w-full h-full z-10"
        >
          <MapPanController center={position} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url={tileServer}
          />
          <ClickHandler onMapClick={checkAndSetPosition} />
          <Marker
            position={position}
            icon={markerIcon}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const marker = e.target;
                const newPos = marker.getLatLng();
                checkAndSetPosition(newPos.lat, newPos.lng);
              },
            }}
          />
        </MapContainer>

        {/* Quick GPS button inside map */}
        <div className="absolute top-3 right-3 z-20">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="shadow-md bg-white/95 dark:bg-slate-900/95 text-xs"
            leftIcon={<Navigation className="w-3.5 h-3.5 text-civic-600" />}
            onClick={handleUseGps}
          >
            Pin My GPS Location
          </Button>
        </div>

        {/* Instructions banner */}
        <div className="absolute bottom-3 inset-x-3 z-20 bg-slate-900/85 backdrop-blur-xs text-white text-[11px] p-2 rounded-lg flex items-center justify-between pointer-events-none">
          <span className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-civic-300 shrink-0" />
            <span>Click map or drag the pin directly over the problem site</span>
          </span>
          <span className="font-mono text-[10px] text-slate-300 shrink-0 ml-2">
            {position[0].toFixed(4)}, {position[1].toFixed(4)}
          </span>
        </div>
      </div>

      {/* Validation Warning Alert (Requirement 6) */}
      {!validationResult.isValid && (
        <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Location Outside Selected City Boundary</p>
            <p className="mt-0.5 text-[11px] leading-relaxed">
              {validationResult.warningMessage}
            </p>
            <p className="mt-1 text-[11px] text-rose-600 font-medium">
              Tip: Change your selected city from the top bar if this issue belongs to another municipal corporation.
            </p>
          </div>
        </div>
      )}

      {validationResult.isValid && (
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
            <CheckCircle className="w-3.5 h-3.5" /> Validated inside {currentCity.name} Municipal Limits
          </span>
          <span className="text-slate-400">
            Coordinates: {position[0].toFixed(5)}, {position[1].toFixed(5)}
          </span>
        </div>
      )}
    </div>
  );
};
