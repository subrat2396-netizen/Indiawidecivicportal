export interface WardInfo {
  number: string;
  name: string;
  councilorName?: string;
  zonalOffice?: string;
}

export interface LocalityInfo {
  id: string;
  name: string;
  pincode: string;
  wards: WardInfo[];
}

export interface CityBoundary {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface DistrictInfo {
  id: string;
  name: string;
  division?: string;
  headquarters?: string;
  stateName?: string;
  stateCode?: string;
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
  defaultZoom: number;
  boundary: CityBoundary;
  municipalCorporation: string;
  helplinePhone: string;
  officialPortalUrl: string;
  localities: LocalityInfo[];
  populationDesc?: string;
  districtInfo?: DistrictInfo;
}

export interface DistrictCityItem {
  id: string;
  name: string;
  type?: string;
  alternateNames?: string;
  lat: number;
  lng: number;
  municipalCorporation?: string;
  helplinePhone?: string;
  officialPortalUrl?: string;
  populationDesc?: string;
}

export interface DistrictData {
  id: string;
  name: string;
  division?: string;
  headquarters?: string;
  alternateNames?: string;
  stateId: string;
  stateName: string;
  stateCode?: string;
  cityCount: number;
  cities: DistrictCityItem[];
}

export interface StateData {
  id: string;
  name: string;
  code: string;
  country?: string;
  type?: string;
  alternateNames?: string;
  districtCount?: number;
}

export interface SelectedLocationState {
  city: CityData;
  locality?: string;
  ward?: string;
  isAutoDetected: boolean;
  detectedCoordinates?: {
    lat: number;
    lng: number;
  };
}
