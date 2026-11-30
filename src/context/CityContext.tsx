import React, { createContext, useContext, useEffect, useState } from 'react';
import { CityData, LocalityInfo, WardInfo } from '@/types/city';
import { MOCK_CITIES } from '@/data/mock/cities';
import { cityService } from '@/services/cityService';

interface CityContextType {
  currentCity: CityData;
  selectedLocality: LocalityInfo | null;
  selectedWard: WardInfo | null;
  allCities: CityData[];
  isAutoDetected: boolean;
  isCityModalOpen: boolean;
  isLocating: boolean;
  locationError: string | null;
  setCityModalOpen: (open: boolean) => void;
  selectCity: (cityId: string) => void;
  selectLocality: (localityId: string | null) => void;
  selectWard: (wardNumber: string | null) => void;
  detectCurrentLocation: () => Promise<void>;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

export const CityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allCities, setAllCities] = useState<CityData[]>(MOCK_CITIES);
  const [currentCity, setCurrentCity] = useState<CityData>(() => {
    const saved = localStorage.getItem('fmc_selected_city');
    if (saved) {
      const found = MOCK_CITIES.find((c) => c.id === saved);
      if (found) return found;
    }
    // Default to Lucknow, Uttar Pradesh
    const lko = MOCK_CITIES.find((c) => c.id === 'lucknow');
    return lko || MOCK_CITIES[0];
  });

  const [selectedLocality, setSelectedLocality] = useState<LocalityInfo | null>(() => {
    return currentCity.localities[0] || null;
  });

  const [selectedWard, setSelectedWard] = useState<WardInfo | null>(() => {
    return currentCity.localities[0]?.wards[0] || null;
  });

  const [isAutoDetected, setIsAutoDetected] = useState(false);
  const [isCityModalOpen, setCityModalOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    cityService.getCities().then((res) => {
      if (res.data && res.data.length > 0) {
        setAllCities(res.data);
        const saved = localStorage.getItem('fmc_selected_city');
        if (saved) {
          const found = res.data.find((c) => c.id.toLowerCase() === saved.toLowerCase());
          if (found) {
            setCurrentCity(found);
            return;
          }
        }
        const defaultLko = res.data.find((c) => c.id === 'lucknow') || res.data[0];
        setCurrentCity(defaultLko);
      }
    });
  }, []);

  const selectCity = async (cityId: string) => {
    let target = allCities.find((c) => c.id.toLowerCase() === cityId.toLowerCase());
    if (!target) {
      try {
        const res = await cityService.getCityById(cityId);
        if (res.data) target = res.data;
      } catch (e) {
        console.error('Could not fetch target city details', e);
      }
    }

    if (target) {
      setCurrentCity(target);
      const defaultLocality = target.localities?.[0] || null;
      setSelectedLocality(defaultLocality);
      setSelectedWard(defaultLocality?.wards?.[0] || null);
      setIsAutoDetected(false);
      localStorage.setItem('fmc_selected_city', target.id);
      setLocationError(null);
    }
  };

  const selectLocality = (localityId: string | null) => {
    if (!localityId) {
      setSelectedLocality(null);
      setSelectedWard(null);
      return;
    }
    const loc = currentCity.localities.find((l) => l.id === localityId) || null;
    setSelectedLocality(loc);
    setSelectedWard(loc?.wards[0] || null);
  };

  const selectWard = (wardNumber: string | null) => {
    if (!wardNumber || !selectedLocality) {
      setSelectedWard(null);
      return;
    }
    const w = selectedLocality.wards.find((ward) => ward.number === wardNumber) || null;
    setSelectedWard(w);
  };

  const detectCurrentLocation = async (): Promise<void> => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser. Please select your city manually.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const detected = await cityService.detectCityFromCoordinates(lat, lng);

          if (detected) {
            setCurrentCity(detected.city);
            setSelectedLocality(detected.city.localities[0] || null);
            setSelectedWard(detected.city.localities[0]?.wards[0] || null);
            setIsAutoDetected(true);
            localStorage.setItem('fmc_selected_city', detected.city.id);
          } else {
            setLocationError('Unable to match your GPS coordinates to a serviced municipal corporation. Defaulting to manual selection.');
          }
        } catch {
          setLocationError('Failed detecting city from coordinates.');
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Location permission denied. You can continue using Fix My City by selecting your city manually.');
        } else {
          setLocationError('Location detection timed out or failed. Please select your city manually.');
        }
      },
      { timeout: 8000 }
    );
  };

  return (
    <CityContext.Provider
      value={{
        currentCity,
        selectedLocality,
        selectedWard,
        allCities,
        isAutoDetected,
        isCityModalOpen,
        isLocating,
        locationError,
        setCityModalOpen,
        selectCity,
        selectLocality,
        selectWard,
        detectCurrentLocation,
      }}
    >
      {children}
    </CityContext.Provider>
  );
};

export function useCity() {
  const context = useContext(CityContext);
  if (!context) throw new Error('useCity must be used within CityProvider');
  return context;
}
