// Auto-generated India-wide location dataset
import data from './india_locations_data.json';

export interface WardData {
  number: string;
  name: string;
  zonalOffice?: string;
}

export interface LocalityData {
  id: string;
  name: string;
  pincode: string;
  wards?: WardData[];
}

export interface CityData {
  id: string;
  name: string;
  state: string;
  district: string;
  districtId?: string;
  type?: string;
  alternateNames?: string;
  lat: number;
  lng: number;
  boundary: {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
  };
  municipalCorporation: string;
  helplinePhone: string;
  officialPortalUrl: string;
  populationDesc?: string;
  localities?: LocalityData[];
}

export interface DistrictData {
  id: string;
  name: string;
  division?: string;
  headquarters?: string;
  alternateNames?: string;
  cities: CityData[];
}

export interface StateData {
  id: string;
  name: string;
  code: string;
  country: string;
  type: 'State' | 'Union Territory';
  alternateNames?: string;
  districts: DistrictData[];
}

export const ALL_INDIA_STATES: StateData[] = data as any;
