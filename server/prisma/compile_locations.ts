import fs from 'fs';
import path from 'path';
import { UP_DISTRICTS } from './up_districts_data';

// Load regional JS files
const south = require('./data/states_south.js');
const westCentral = require('./data/states_west_central.js');
const north = require('./data/states_north.js');
const east = require('./data/states_east.js');
const northeast = require('./data/states_northeast.js');

// Format Uttar Pradesh state object
const upState = {
  id: 'uttar-pradesh',
  name: 'Uttar Pradesh',
  code: 'UP',
  type: 'State',
  alternateNames: 'UP, United Provinces',
  districts: UP_DISTRICTS.map((d: any) => ({
    id: d.id,
    name: d.name,
    division: d.division,
    headquarters: d.headquarters,
    cities: d.cities.map((c: any) => ({
      ...c,
      state: 'Uttar Pradesh',
      district: d.name
    }))
  }))
};

const allStates = [
  ...south,
  ...westCentral,
  ...north,
  ...east,
  ...northeast,
  upState
];

// Sort alphabetically by name
allStates.sort((a, b) => a.name.localeCompare(b.name));

console.log(`\n=== INDIA-WIDE LOCATION DATASET COMPILATION ===`);
console.log(`Total States & UTs: ${allStates.length}`);

const statesOnly = allStates.filter(s => s.type === 'State');
const utsOnly = allStates.filter(s => s.type === 'Union Territory');
console.log(`States count: ${statesOnly.length} (Expected: 28)`);
console.log(`UTs count: ${utsOnly.length} (Expected: 8)`);

let totalDistricts = 0;
let totalCities = 0;
const districtIdSet = new Set<string>();
const cityIdSet = new Set<string>();

allStates.forEach(state => {
  totalDistricts += state.districts.length;
  state.districts.forEach((dist: any) => {
    if (districtIdSet.has(dist.id)) {
      console.warn(`WARNING: Duplicate district ID detected: ${dist.id} in state ${state.name}`);
    }
    districtIdSet.add(dist.id);

    totalCities += (dist.cities || []).length;
    (dist.cities || []).forEach((c: any) => {
      // Ensure proper city metadata
      c.state = state.name;
      c.district = dist.name;
      c.districtId = dist.id;

      if (cityIdSet.has(c.id)) {
        // Namespace duplicate town ids if any (e.g. aurangabad)
        const newId = `${dist.id}-${c.id}`;
        // console.log(`Disambiguating city ID: ${c.id} -> ${newId}`);
        c.id = newId;
      }
      cityIdSet.add(c.id);
    });
  });
});

console.log(`Total Districts: ${totalDistricts}`);
console.log(`Total Cities/ULBs/Towns: ${totalCities}`);

// Save consolidated JSON file
const outJsonPath = path.join(__dirname, 'india_locations_data.json');
fs.writeFileSync(outJsonPath, JSON.stringify(allStates, null, 2), 'utf8');
console.log(`Wrote consolidated data to ${outJsonPath}`);

// Also export a small TypeScript wrapper for type safety
const tsContent = `// Auto-generated India-wide location dataset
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
`;

const outTsPath = path.join(__dirname, 'india_locations_data.ts');
fs.writeFileSync(outTsPath, tsContent, 'utf8');
console.log(`Wrote TypeScript definition to ${outTsPath}\n`);
