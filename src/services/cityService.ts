import { CityData, DistrictData, StateData, SelectedLocationState } from '@/types/city';
import { MOCK_CITIES } from '@/data/mock/cities';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

class CityService {
  private cities: CityData[] = MOCK_CITIES;

  async getStates(): Promise<ApiResponse<StateData[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<StateData[]>('/cities/states');
      } catch (e) {
        console.warn('Falling back to default state list', e);
      }
    }

    await simulateLatency(80);
    return wrapResponse([
      { id: 'uttar-pradesh', name: 'Uttar Pradesh', code: 'UP', districtCount: 75 },
      { id: 'karnataka', name: 'Karnataka', code: 'KA', districtCount: 1 },
      { id: 'maharashtra', name: 'Maharashtra', code: 'MH', districtCount: 1 },
      { id: 'delhi', name: 'Delhi', code: 'DL', districtCount: 1 },
    ]);
  }

  async getDistricts(state: string = 'uttar-pradesh', search?: string): Promise<ApiResponse<DistrictData[]>> {
    if (!IS_MOCK_MODE) {
      try {
        const queryParams = new URLSearchParams();
        if (state) queryParams.set('state', state);
        if (search) queryParams.set('search', search);
        const qs = queryParams.toString() ? `?${queryParams.toString()}` : '';
        return await apiFetch<DistrictData[]>(`/cities/districts${qs}`);
      } catch (e) {
        console.warn('Falling back to local district data', e);
      }
    }

    await simulateLatency(100);
    return wrapResponse([]);
  }

  async getCities(params?: {
    state?: string;
    district?: string;
    type?: string;
    search?: string;
  }): Promise<ApiResponse<CityData[]>> {
    if (!IS_MOCK_MODE) {
      try {
        const queryParams = new URLSearchParams();
        if (params?.state) queryParams.set('state', params.state);
        if (params?.district) queryParams.set('district', params.district);
        if (params?.type) queryParams.set('type', params.type);
        if (params?.search) queryParams.set('search', params.search);
        const qs = queryParams.toString() ? `?${queryParams.toString()}` : '';
        const res = await apiFetch<CityData[]>(`/cities${qs}`);
        if (!params || Object.keys(params).length === 0) {
          this.cities = res.data;
        }
        return res;
      } catch (e) {
        console.warn('Falling back to local city dataset', e);
      }
    }

    await simulateLatency(100);
    let filtered = this.cities;
    if (params?.state) {
      const s = params.state.toLowerCase();
      filtered = filtered.filter((c) => c.state.toLowerCase().includes(s));
    }
    if (params?.district) {
      const d = params.district.toLowerCase();
      filtered = filtered.filter((c) => c.district.toLowerCase().includes(d) || c.districtId?.toLowerCase() === d);
    }
    if (params?.type) {
      filtered = filtered.filter((c) => c.type === params.type);
    }
    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.district.toLowerCase().includes(q) ||
          c.municipalCorporation.toLowerCase().includes(q)
      );
    }
    return wrapResponse(filtered);
  }

  async getCityById(id: string): Promise<ApiResponse<CityData | null>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CityData>(`/cities/${id}`);
      } catch (e) {
        console.warn(`Falling back to local data for city ${id}`, e);
      }
    }

    await simulateLatency(80);
    const city = this.cities.find((c) => c.id.toLowerCase() === id.toLowerCase()) || null;
    return wrapResponse(city);
  }

  async searchCities(query: string): Promise<ApiResponse<CityData[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CityData[]>(`/cities?search=${encodeURIComponent(query.trim())}`);
      } catch (e) {
        console.warn('Search API failed, falling back to local search', e);
      }
    }

    await simulateLatency(100);
    const q = query.toLowerCase().trim();
    if (!q) return wrapResponse(this.cities);

    const matches = this.cities.filter((c) => {
      const matchName = c.name.toLowerCase().includes(q);
      const matchState = c.state.toLowerCase().includes(q);
      const matchDistrict = c.district.toLowerCase().includes(q);
      const matchLocality = c.localities.some((l) =>
        l.name.toLowerCase().includes(q) || l.pincode.includes(q) || l.wards.some((w) => w.name.toLowerCase().includes(q))
      );
      return matchName || matchState || matchDistrict || matchLocality;
    });

    return wrapResponse(matches);
  }

  async validateProblemLocation(cityId: string, lat: number, lng: number): Promise<{
    isValid: boolean;
    distanceKmEstimated?: number;
    warningMessage?: string;
  }> {
    if (!IS_MOCK_MODE) {
      try {
        const res = await apiFetch<{
          isValid: boolean;
          distanceKmEstimated?: number;
          warningMessage?: string;
        }>('/cities/validate-location', {
          method: 'POST',
          body: JSON.stringify({ cityId: cityId.toLowerCase(), lat, lng }),
        });
        return res.data;
      } catch (e: any) {
        console.warn('Backend boundary check error, falling back to local calculation', e);
      }
    }

    const city = this.cities.find((c) => c.id.toLowerCase() === cityId.toLowerCase()) || this.cities[0];
    return this.isLocationWithinCity(lat, lng, city);
  }

  /**
   * Validates if a problem's latitude and longitude fall within the boundary of the selected city.
   * Fulfills Requirement 6: "Show a helpful validation message if the selected problem location appears outside that city."
   */
  isLocationWithinCity(lat: number, lng: number, city: CityData): {
    isValid: boolean;
    distanceKmEstimated?: number;
    warningMessage?: string;
  } {
    const { boundary } = city;
    const isWithin =
      lat >= boundary.minLat &&
      lat <= boundary.maxLat &&
      lng >= boundary.minLng &&
      lng <= boundary.maxLng;

    if (!isWithin) {
      // Rough Haversine distance in km from city center
      const dLat = (lat - city.lat) * (Math.PI / 180);
      const dLng = (lng - city.lng) * (Math.PI / 180);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(city.lat * (Math.PI / 180)) *
          Math.cos(lat * (Math.PI / 180)) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const approxDistance = Math.round(6371 * c);

      return {
        isValid: false,
        distanceKmEstimated: approxDistance,
        warningMessage: `The selected pin location appears to be ~${approxDistance} km outside ${city.name} municipal limits. Reports can only be routed to ${city.municipalCorporation} for resolution within the city.`,
      };
    }

    return { isValid: true };
  }

  async detectCityFromCoordinates(lat: number, lng: number): Promise<{ city: CityData } | null> {
    const citiesRes = await this.getCities();
    for (const c of citiesRes.data) {
      if (this.isLocationWithinCity(lat, lng, c).isValid) {
        return { city: c };
      }
    }
    return null;
  }

  getDefaultCity(): CityData {
    return this.cities[0] || MOCK_CITIES[0];
  }

  getDefaultLocationState(): SelectedLocationState {
    const defaultCity = this.getDefaultCity();
    const defaultLocality = defaultCity.localities[0];
    const defaultWard = defaultLocality?.wards[0];

    return {
      city: defaultCity,
      locality: defaultLocality?.name,
      ward: defaultWard?.name,
      isAutoDetected: false,
    };
  }
}

export const cityService = new CityService();
