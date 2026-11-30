// Northeast Zone: Assam, Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim, Tripura
// Sources: Local Government Directory (LGD), Census of India, Official State Urban Portals

module.exports = [
  // 1. Assam (35 districts)
  {
    id: 'assam',
    name: 'Assam',
    code: 'AS',
    type: 'State',
    alternateNames: 'Asom, Axom, Pragjyotishpur',
    districts: [
      { id: 'as-kamrup-metropolitan', name: 'Kamrup Metropolitan', headquarters: 'Guwahati', alternateNames: 'Guwahati Metro', cities: [{ id: 'guwahati', name: 'Guwahati', type: 'Municipal Corporation', lat: 26.1445, lng: 91.7362, boundary: { minLat: 26.05, maxLat: 26.25, minLng: 91.6, maxLng: 91.9 }, municipalCorporation: 'Guwahati Municipal Corporation (GMC)', helplinePhone: '0361-2533032 / 7086053888', officialPortalUrl: 'https://gmc.assam.gov.in', populationDesc: 'Premier Gateway of Northeast • 1.1 Million Citizens • 60 Wards', alternateNames: 'Gauhati, Pragjyotishpur', localities: [
        { id: 'paltan-bazar', name: 'Paltan Bazaar', pincode: '781008', wards: [{ number: 'GMC-24', name: 'Paltan Bazar Ward', zonalOffice: 'Central Zone Office' }] },
        { id: 'dispur', name: 'Dispur / Last Gate', pincode: '781006', wards: [{ number: 'GMC-48', name: 'Dispur Capital Ward', zonalOffice: 'Dispur Zone Office' }] },
        { id: 'gs-road', name: 'G.S. Road / Christian Basti', pincode: '781005', wards: [{ number: 'GMC-32', name: 'Bhangagarh Ward', zonalOffice: 'South Zone Office' }] }
      ]}] },
      { id: 'as-dibrugarh', name: 'Dibrugarh', headquarters: 'Dibrugarh', alternateNames: 'Tea City of India', cities: [{ id: 'dibrugarh', name: 'Dibrugarh', type: 'Municipal Corporation', lat: 27.4728, lng: 94.9120, boundary: { minLat: 27.43, maxLat: 27.52, minLng: 94.86, maxLng: 94.97 }, municipalCorporation: 'Dibrugarh Municipal Corporation (DMC)', helplinePhone: '0373-2320422', officialPortalUrl: 'https://dibrugarhmunicipality.org.in', populationDesc: 'Tea City of India • 22 Wards' }] },
      { id: 'as-silchar', name: 'Cachar', headquarters: 'Silchar', alternateNames: 'Silchar, Barak Valley', cities: [{ id: 'silchar', name: 'Silchar', type: 'Municipal Board', lat: 24.8333, lng: 92.7789, boundary: { minLat: 24.8, maxLat: 24.87, minLng: 92.74, maxLng: 92.82 }, municipalCorporation: 'Silchar Municipal Board', helplinePhone: '03842-232120' }] },
      { id: 'as-jorhat', name: 'Jorhat', headquarters: 'Jorhat', cities: [{ id: 'jorhat', name: 'Jorhat', type: 'Municipal Board', lat: 26.7509, lng: 94.2037, boundary: { minLat: 26.72, maxLat: 26.79, minLng: 94.17, maxLng: 94.24 }, municipalCorporation: 'Jorhat Municipal Board', helplinePhone: '0376-2320021' }] },
      { id: 'as-nagaon', name: 'Nagaon', headquarters: 'Nagaon', cities: [{ id: 'nagaon', name: 'Nagaon', type: 'Municipal Board', lat: 26.3468, lng: 92.6840, boundary: { minLat: 26.31, maxLat: 26.38, minLng: 92.65, maxLng: 92.72 }, municipalCorporation: 'Nagaon Municipal Board' }] },
      { id: 'as-tinsukia', name: 'Tinsukia', headquarters: 'Tinsukia', cities: [{ id: 'tinsukia', name: 'Tinsukia', type: 'Municipal Board', lat: 27.4922, lng: 95.3468, boundary: { minLat: 27.46, maxLat: 27.53, minLng: 95.31, maxLng: 95.38 }, municipalCorporation: 'Tinsukia Municipal Board' }] },
      { id: 'as-tezpur', name: 'Sonitpur', headquarters: 'Tezpur', alternateNames: 'Tezpur', cities: [{ id: 'tezpur', name: 'Tezpur', type: 'Municipal Board', lat: 26.6338, lng: 92.7926, boundary: { minLat: 26.6, maxLat: 26.67, minLng: 92.76, maxLng: 92.83 }, municipalCorporation: 'Tezpur Municipal Board', alternateNames: 'City of Blood / City of Eternal Romance' }] },
      { id: 'as-bongaigaon', name: 'Bongaigaon', headquarters: 'Bongaigaon', cities: [{ id: 'bongaigaon', name: 'Bongaigaon', type: 'Municipal Board', lat: 26.5024, lng: 90.5562, boundary: { minLat: 26.47, maxLat: 26.54, minLng: 90.52, maxLng: 90.59 }, municipalCorporation: 'Bongaigaon Municipal Board' }] },
      { id: 'as-kamrup-rural', name: 'Kamrup Rural', headquarters: 'Amingaon', cities: [{ id: 'palasbari', name: 'Palasbari', type: 'Municipal Board', lat: 26.1300, lng: 91.5000, boundary: { minLat: 26.1, maxLat: 26.16, minLng: 91.47, maxLng: 91.53 }, municipalCorporation: 'Palasbari Municipal Board' }] },
      { id: 'as-barpeta', name: 'Barpeta', headquarters: 'Barpeta', cities: [{ id: 'barpeta', name: 'Barpeta', type: 'Municipal Board', lat: 26.3200, lng: 91.0000, boundary: { minLat: 26.29, maxLat: 26.35, minLng: 90.97, maxLng: 91.04 }, municipalCorporation: 'Barpeta Municipal Board' }] },
      { id: 'as-biswanath', name: 'Biswanath', headquarters: 'Biswanath Chariali', cities: [{ id: 'biswanath-chariali', name: 'Biswanath Chariali', type: 'Municipal Board', lat: 26.7300, lng: 93.1500, boundary: { minLat: 26.7, maxLat: 26.76, minLng: 93.12, maxLng: 93.18 }, municipalCorporation: 'Biswanath Chariali Municipal Board' }] },
      { id: 'as-charaideo', name: 'Charaideo', headquarters: 'Sonari', cities: [{ id: 'sonari', name: 'Sonari', type: 'Municipal Board', lat: 27.0200, lng: 95.0300, boundary: { minLat: 26.99, maxLat: 27.05, minLng: 95.0, maxLng: 95.06 }, municipalCorporation: 'Sonari Municipal Board' }] },
      { id: 'as-chirang', name: 'Chirang', headquarters: 'Kajalgaon', cities: [{ id: 'kajalgaon', name: 'Kajalgaon', type: 'Town Committee', lat: 26.5500, lng: 90.5000, boundary: { minLat: 26.52, maxLat: 26.58, minLng: 90.47, maxLng: 90.53 }, municipalCorporation: 'Kajalgaon Town Committee' }] },
      { id: 'as-darrang', name: 'Darrang', headquarters: 'Mangaldai', cities: [{ id: 'mangaldai', name: 'Mangaldai', type: 'Municipal Board', lat: 26.4300, lng: 92.0300, boundary: { minLat: 26.4, maxLat: 26.46, minLng: 92.0, maxLng: 92.06 }, municipalCorporation: 'Mangaldai Municipal Board' }] },
      { id: 'as-dhemaji', name: 'Dhemaji', headquarters: 'Dhemaji', cities: [{ id: 'dhemaji', name: 'Dhemaji', type: 'Municipal Board', lat: 27.4800, lng: 94.5800, boundary: { minLat: 27.45, maxLat: 27.51, minLng: 94.55, maxLng: 94.61 }, municipalCorporation: 'Dhemaji Municipal Board' }] },
      { id: 'as-dhubri', name: 'Dhubri', headquarters: 'Dhubri', cities: [{ id: 'dhubri', name: 'Dhubri', type: 'Municipal Board', lat: 26.0200, lng: 89.9800, boundary: { minLat: 25.99, maxLat: 26.05, minLng: 89.95, maxLng: 90.01 }, municipalCorporation: 'Dhubri Municipal Board' }] },
      { id: 'as-dima-hasao', name: 'Dima Hasao', headquarters: 'Haflong', alternateNames: 'North Cachar Hills', cities: [{ id: 'haflong', name: 'Haflong', type: 'Town Committee', lat: 25.1800, lng: 93.0300, boundary: { minLat: 25.15, maxLat: 25.21, minLng: 93.0, maxLng: 93.06 }, municipalCorporation: 'Haflong Town Committee' }] },
      { id: 'as-goalpara', name: 'Goalpara', headquarters: 'Goalpara', cities: [{ id: 'goalpara', name: 'Goalpara', type: 'Municipal Board', lat: 26.1700, lng: 90.6200, boundary: { minLat: 26.14, maxLat: 26.2, minLng: 90.59, maxLng: 90.65 }, municipalCorporation: 'Goalpara Municipal Board' }] },
      { id: 'as-golaghat', name: 'Golaghat', headquarters: 'Golaghat', cities: [{ id: 'golaghat', name: 'Golaghat', type: 'Municipal Board', lat: 26.5200, lng: 93.9700, boundary: { minLat: 26.49, maxLat: 26.55, minLng: 93.94, maxLng: 94.0 }, municipalCorporation: 'Golaghat Municipal Board' }] },
      { id: 'as-hailakandi', name: 'Hailakandi', headquarters: 'Hailakandi', cities: [{ id: 'hailakandi', name: 'Hailakandi', type: 'Municipal Board', lat: 24.6800, lng: 92.5600, boundary: { minLat: 24.65, maxLat: 24.71, minLng: 92.53, maxLng: 92.59 }, municipalCorporation: 'Hailakandi Municipal Board' }] },
      { id: 'as-hojai', name: 'Hojai', headquarters: 'Hojai', cities: [{ id: 'hojai', name: 'Hojai', type: 'Municipal Board', lat: 26.0000, lng: 92.8600, boundary: { minLat: 25.97, maxLat: 26.03, minLng: 92.83, maxLng: 92.89 }, municipalCorporation: 'Hojai Municipal Board' }] },
      { id: 'as-karbi-anglong', name: 'Karbi Anglong', headquarters: 'Diphu', cities: [{ id: 'diphu', name: 'Diphu', type: 'Town Committee', lat: 25.8400, lng: 93.4300, boundary: { minLat: 25.81, maxLat: 25.87, minLng: 93.4, maxLng: 93.46 }, municipalCorporation: 'Diphu Town Committee' }] },
      { id: 'as-karimganj', name: 'Karimganj', headquarters: 'Karimganj', cities: [{ id: 'karimganj', name: 'Karimganj', type: 'Municipal Board', lat: 24.8700, lng: 92.3500, boundary: { minLat: 24.84, maxLat: 24.9, minLng: 92.32, maxLng: 92.38 }, municipalCorporation: 'Karimganj Municipal Board' }] },
      { id: 'as-kokrajhar', name: 'Kokrajhar', headquarters: 'Kokrajhar', alternateNames: 'Bodoland Territorial Region', cities: [{ id: 'kokrajhar', name: 'Kokrajhar', type: 'Municipal Board', lat: 26.4000, lng: 90.2700, boundary: { minLat: 26.37, maxLat: 26.43, minLng: 90.24, maxLng: 90.3 }, municipalCorporation: 'Kokrajhar Municipal Board' }] },
      { id: 'as-lakhimpur', name: 'Lakhimpur', headquarters: 'North Lakhimpur', cities: [{ id: 'north-lakhimpur', name: 'North Lakhimpur', type: 'Municipal Board', lat: 27.2300, lng: 94.1000, boundary: { minLat: 27.2, maxLat: 27.26, minLng: 94.07, maxLng: 94.13 }, municipalCorporation: 'North Lakhimpur Municipal Board' }] },
      { id: 'as-majuli', name: 'Majuli', headquarters: 'Garamur', alternateNames: 'River Island of Majuli', cities: [{ id: 'garamur', name: 'Garamur', type: 'Town Committee', lat: 26.9600, lng: 94.1900, boundary: { minLat: 26.93, maxLat: 26.99, minLng: 94.16, maxLng: 94.22 }, municipalCorporation: 'Majuli Administrative Authority' }] },
      { id: 'as-morigaon', name: 'Morigaon', headquarters: 'Morigaon', cities: [{ id: 'morigaon', name: 'Morigaon', type: 'Municipal Board', lat: 26.2500, lng: 92.3400, boundary: { minLat: 26.22, maxLat: 26.28, minLng: 92.31, maxLng: 92.37 }, municipalCorporation: 'Morigaon Municipal Board' }] },
      { id: 'as-nalbari', name: 'Nalbari', headquarters: 'Nalbari', cities: [{ id: 'nalbari', name: 'Nalbari', type: 'Municipal Board', lat: 26.4400, lng: 91.4400, boundary: { minLat: 26.41, maxLat: 26.47, minLng: 91.41, maxLng: 91.47 }, municipalCorporation: 'Nalbari Municipal Board' }] },
      { id: 'as-sivasagar', name: 'Sivasagar', headquarters: 'Sivasagar', alternateNames: 'Sibsagar', cities: [{ id: 'sivasagar', name: 'Sivasagar', type: 'Municipal Board', lat: 26.9800, lng: 94.6300, boundary: { minLat: 26.95, maxLat: 27.01, minLng: 94.6, maxLng: 94.66 }, municipalCorporation: 'Sivasagar Municipal Board' }] },
      { id: 'as-south-salmara-mankachar', name: 'South Salmara-Mankachar', headquarters: 'Hatsingimari', cities: [{ id: 'mankachar', name: 'Mankachar', type: 'Town Committee', lat: 25.5300, lng: 89.8600, boundary: { minLat: 25.5, maxLat: 25.56, minLng: 89.83, maxLng: 89.89 }, municipalCorporation: 'Mankachar Town Committee' }] },
      { id: 'as-udalguri', name: 'Udalguri', headquarters: 'Udalguri', cities: [{ id: 'udalguri', name: 'Udalguri', type: 'Municipal Board', lat: 26.7400, lng: 92.0900, boundary: { minLat: 26.71, maxLat: 26.77, minLng: 92.06, maxLng: 92.12 }, municipalCorporation: 'Udalguri Municipal Board' }] },
      { id: 'as-west-karbi-anglong', name: 'West Karbi Anglong', headquarters: 'Hamren', cities: [{ id: 'hamren', name: 'Hamren', type: 'Town Committee', lat: 25.8600, lng: 92.5700, boundary: { minLat: 25.83, maxLat: 25.89, minLng: 92.54, maxLng: 92.6 }, municipalCorporation: 'Hamren Town Committee' }] },
      { id: 'as-tamulpur', name: 'Tamulpur', headquarters: 'Tamulpur', cities: [{ id: 'tamulpur', name: 'Tamulpur', type: 'Town Committee', lat: 26.6300, lng: 91.5700, boundary: { minLat: 26.6, maxLat: 26.66, minLng: 91.54, maxLng: 91.6 }, municipalCorporation: 'Tamulpur Town Committee' }] },
      { id: 'as-bajali', name: 'Bajali', headquarters: 'Pathsala', cities: [{ id: 'pathsala', name: 'Pathsala', type: 'Municipal Board', lat: 26.4900, lng: 91.1800, boundary: { minLat: 26.46, maxLat: 26.52, minLng: 91.15, maxLng: 91.21 }, municipalCorporation: 'Pathsala Municipal Board' }] },
      { id: 'as-baksa', name: 'Baksa', headquarters: 'Musalpur', cities: [{ id: 'musalpur', name: 'Musalpur', type: 'Town Committee', lat: 26.5800, lng: 91.4100, boundary: { minLat: 26.55, maxLat: 26.61, minLng: 91.38, maxLng: 91.44 }, municipalCorporation: 'Musalpur Town Committee' }] }
    ]
  },

  // 2. Arunachal Pradesh (26 districts)
  {
    id: 'arunachal-pradesh',
    name: 'Arunachal Pradesh',
    code: 'AR',
    type: 'State',
    alternateNames: 'Land of Dawn-lit Mountains, NEFA',
    districts: [
      { id: 'ar-itangar', name: 'Papum Pare', headquarters: 'Yupia', alternateNames: 'Itanagar, Capital Complex', cities: [{ id: 'itanagar', name: 'Itanagar', type: 'Municipal Corporation', lat: 27.0844, lng: 93.6053, boundary: { minLat: 27.04, maxLat: 27.14, minLng: 93.55, maxLng: 93.68 }, municipalCorporation: 'Itanagar Municipal Corporation (IMC)', helplinePhone: '0360-2212374', officialPortalUrl: 'https://imc.arunachal.gov.in', populationDesc: 'Capital of Arunachal Pradesh • 20 Wards', alternateNames: 'Naharlagun, Capital Complex' }, { id: 'naharlagun', name: 'Naharlagun', type: 'Town Area', lat: 27.1050, lng: 93.6930, boundary: { minLat: 27.08, maxLat: 27.13, minLng: 93.66, maxLng: 93.72 }, municipalCorporation: 'Itanagar Municipal Corporation - Naharlagun Zone' }] },
      { id: 'ar-tawang', name: 'Tawang', headquarters: 'Tawang', cities: [{ id: 'tawang', name: 'Tawang', type: 'Town', lat: 27.5861, lng: 91.8594, boundary: { minLat: 27.56, maxLat: 27.61, minLng: 91.83, maxLng: 91.88 }, municipalCorporation: 'Tawang Town Management Authority' }] },
      { id: 'ar-west-kameng', name: 'West Kameng', headquarters: 'Bomdila', cities: [{ id: 'bomdila', name: 'Bomdila', type: 'Town', lat: 27.2644, lng: 92.4222, boundary: { minLat: 27.24, maxLat: 27.29, minLng: 92.39, maxLng: 92.45 }, municipalCorporation: 'Bomdila Town Committee' }] },
      { id: 'ar-east-kameng', name: 'East Kameng', headquarters: 'Seppa', cities: [{ id: 'seppa', name: 'Seppa', type: 'Town', lat: 27.3500, lng: 93.0333, boundary: { minLat: 27.32, maxLat: 27.38, minLng: 93.0, maxLng: 93.06 }, municipalCorporation: 'Seppa Town Committee' }] },
      { id: 'ar-lower-subansiri', name: 'Lower Subansiri', headquarters: 'Ziro', cities: [{ id: 'ziro', name: 'Ziro', type: 'Town', lat: 27.5300, lng: 93.8300, boundary: { minLat: 27.5, maxLat: 27.56, minLng: 93.8, maxLng: 93.86 }, municipalCorporation: 'Ziro Town Committee' }] },
      { id: 'ar-upper-subansiri', name: 'Upper Subansiri', headquarters: 'Daporijo', cities: [{ id: 'daporijo', name: 'Daporijo', type: 'Town', lat: 27.9800, lng: 94.2200, boundary: { minLat: 27.95, maxLat: 28.01, minLng: 94.19, maxLng: 94.25 }, municipalCorporation: 'Daporijo Town Committee' }] },
      { id: 'ar-west-siang', name: 'West Siang', headquarters: 'Aalo', alternateNames: 'Along', cities: [{ id: 'aalo', name: 'Aalo', type: 'Town', lat: 28.1700, lng: 94.8000, boundary: { minLat: 28.14, maxLat: 28.2, minLng: 94.77, maxLng: 94.83 }, municipalCorporation: 'Aalo Town Committee', alternateNames: 'Along' }] },
      { id: 'ar-east-siang', name: 'East Siang', headquarters: 'Pasighat', cities: [{ id: 'pasighat', name: 'Pasighat', type: 'Municipal Council', lat: 28.0700, lng: 95.3300, boundary: { minLat: 28.04, maxLat: 28.1, minLng: 95.3, maxLng: 95.36 }, municipalCorporation: 'Pasighat Municipal Council (PMC)', helplinePhone: '0368-2222321' }] },
      { id: 'ar-changlang', name: 'Changlang', headquarters: 'Changlang', cities: [{ id: 'changlang', name: 'Changlang', type: 'Town', lat: 27.1200, lng: 95.7300, boundary: { minLat: 27.09, maxLat: 27.15, minLng: 95.7, maxLng: 95.76 }, municipalCorporation: 'Changlang Town Authority' }] },
      { id: 'ar-tirap', name: 'Tirap', headquarters: 'Khonsa', cities: [{ id: 'khonsa', name: 'Khonsa', type: 'Town', lat: 26.9800, lng: 95.5000, boundary: { minLat: 26.95, maxLat: 27.01, minLng: 95.47, maxLng: 95.53 }, municipalCorporation: 'Khonsa Town Authority' }] },
      { id: 'ar-longding', name: 'Longding', headquarters: 'Longding', cities: [{ id: 'longding', name: 'Longding', type: 'Town', lat: 26.8500, lng: 95.3000, boundary: { minLat: 26.82, maxLat: 26.88, minLng: 95.27, maxLng: 95.33 }, municipalCorporation: 'Longding Town Authority' }] },
      { id: 'ar-anjaw', name: 'Anjaw', headquarters: 'Hawai', cities: [{ id: 'hawai', name: 'Hawai', type: 'Town', lat: 27.8900, lng: 96.8000, boundary: { minLat: 27.86, maxLat: 27.92, minLng: 96.77, maxLng: 96.83 }, municipalCorporation: 'Hawai Local Administration' }] },
      { id: 'ar-dibang-valley', name: 'Dibang Valley', headquarters: 'Anini', cities: [{ id: 'anini', name: 'Anini', type: 'Town', lat: 28.7900, lng: 95.9000, boundary: { minLat: 28.76, maxLat: 28.82, minLng: 95.87, maxLng: 95.93 }, municipalCorporation: 'Anini Local Administration' }] },
      { id: 'ar-lower-dibang-valley', name: 'Lower Dibang Valley', headquarters: 'Roing', cities: [{ id: 'roing', name: 'Roing', type: 'Town', lat: 28.1400, lng: 95.8300, boundary: { minLat: 28.11, maxLat: 28.17, minLng: 95.8, maxLng: 95.86 }, municipalCorporation: 'Roing Town Committee' }] },
      { id: 'ar-lohit', name: 'Lohit', headquarters: 'Tezu', cities: [{ id: 'tezu', name: 'Tezu', type: 'Town', lat: 27.9200, lng: 96.1700, boundary: { minLat: 27.89, maxLat: 27.95, minLng: 96.14, maxLng: 96.2 }, municipalCorporation: 'Tezu Town Committee' }] },
      { id: 'ar-namsai', name: 'Namsai', headquarters: 'Namsai', cities: [{ id: 'namsai', name: 'Namsai', type: 'Town', lat: 27.6700, lng: 95.8600, boundary: { minLat: 27.64, maxLat: 27.7, minLng: 95.83, maxLng: 95.89 }, municipalCorporation: 'Namsai Town Committee' }] },
      { id: 'ar-kurung-kumey', name: 'Kurung Kumey', headquarters: 'Koloriang', cities: [{ id: 'koloriang', name: 'Koloriang', type: 'Town', lat: 27.9000, lng: 93.3500, boundary: { minLat: 27.87, maxLat: 27.93, minLng: 93.32, maxLng: 93.38 }, municipalCorporation: 'Koloriang Local Administration' }] },
      { id: 'ar-kra-daadi', name: 'Kra Daadi', headquarters: 'Jamin', cities: [{ id: 'palin', name: 'Palin', type: 'Town', lat: 27.7200, lng: 93.6300, boundary: { minLat: 27.69, maxLat: 27.75, minLng: 93.6, maxLng: 93.66 }, municipalCorporation: 'Palin Local Administration' }] },
      { id: 'ar-kamle', name: 'Kamle', headquarters: 'Raga', cities: [{ id: 'raga', name: 'Raga', type: 'Town', lat: 27.7800, lng: 94.0200, boundary: { minLat: 27.75, maxLat: 27.81, minLng: 93.99, maxLng: 94.05 }, municipalCorporation: 'Raga Local Administration' }] },
      { id: 'ar-pakke-kessang', name: 'Pakke Kessang', headquarters: 'Lemmi', cities: [{ id: 'lemmi', name: 'Lemmi', type: 'Town', lat: 27.1800, lng: 93.2200, boundary: { minLat: 27.15, maxLat: 27.21, minLng: 93.19, maxLng: 93.25 }, municipalCorporation: 'Lemmi Local Administration' }] },
      { id: 'ar-shi-yomi', name: 'Shi Yomi', headquarters: 'Tato', cities: [{ id: 'tato', name: 'Tato', type: 'Town', lat: 28.5300, lng: 94.3800, boundary: { minLat: 28.5, maxLat: 28.56, minLng: 94.35, maxLng: 94.41 }, municipalCorporation: 'Tato Local Administration' }] },
      { id: 'ar-siang', name: 'Siang', headquarters: 'Boleng', cities: [{ id: 'boleng', name: 'Boleng', type: 'Town', lat: 28.3300, lng: 94.9700, boundary: { minLat: 28.3, maxLat: 28.36, minLng: 94.94, maxLng: 95.0 }, municipalCorporation: 'Boleng Local Administration' }] },
      { id: 'ar-lower-siang', name: 'Lower Siang', headquarters: 'Likabali', cities: [{ id: 'likabali', name: 'Likabali', type: 'Town', lat: 27.6500, lng: 94.7000, boundary: { minLat: 27.62, maxLat: 27.68, minLng: 94.67, maxLng: 94.73 }, municipalCorporation: 'Likabali Local Administration' }] },
      { id: 'ar-lepa-rada', name: 'Lepa Rada', headquarters: 'Basar', cities: [{ id: 'basar', name: 'Basar', type: 'Town', lat: 27.9800, lng: 94.6700, boundary: { minLat: 27.95, maxLat: 28.01, minLng: 94.64, maxLng: 94.7 }, municipalCorporation: 'Basar Town Committee' }] },
      { id: 'ar-upper-siang', name: 'Upper Siang', headquarters: 'Yingkiong', cities: [{ id: 'yingkiong', name: 'Yingkiong', type: 'Town', lat: 28.6200, lng: 94.9200, boundary: { minLat: 28.59, maxLat: 28.65, minLng: 94.89, maxLng: 94.95 }, municipalCorporation: 'Yingkiong Town Authority' }] },
      { id: 'ar-keyi-panyor', name: 'Keyi Panyor', headquarters: 'Yachuli', cities: [{ id: 'yachuli', name: 'Yachuli', type: 'Town', lat: 27.4800, lng: 93.7500, boundary: { minLat: 27.45, maxLat: 27.51, minLng: 93.72, maxLng: 93.78 }, municipalCorporation: 'Yachuli Local Administration' }] }
    ]
  },

  // 3. Manipur (16 districts)
  {
    id: 'manipur',
    name: 'Manipur',
    code: 'MN',
    type: 'State',
    alternateNames: 'Kangleipak, Sanaleibak',
    districts: [
      { id: 'mn-imphal-west', name: 'Imphal West', headquarters: 'Lamphelpat', cities: [{ id: 'imphal', name: 'Imphal', type: 'Municipal Corporation', lat: 24.8170, lng: 93.9368, boundary: { minLat: 24.77, maxLat: 24.87, minLng: 93.88, maxLng: 93.98 }, municipalCorporation: 'Imphal Municipal Corporation (IMC)', helplinePhone: '0385-2451372', officialPortalUrl: 'https://imc.mn.gov.in', populationDesc: 'Capital of Manipur • 27 Wards', alternateNames: 'Kangla, Lamphelpat' }] },
      { id: 'mn-imphal-east', name: 'Imphal East', headquarters: 'Porompat', cities: [{ id: 'porompat', name: 'Porompat', type: 'Municipal Council', lat: 24.8236, lng: 93.9611, boundary: { minLat: 24.8, maxLat: 24.85, minLng: 93.94, maxLng: 93.98 }, municipalCorporation: 'Porompat Municipal Council' }] },
      { id: 'mn-churachandpur', name: 'Churachandpur', headquarters: 'Churachandpur', alternateNames: 'Lamka', cities: [{ id: 'churachandpur', name: 'Churachandpur (Lamka)', type: 'Town Committee', lat: 24.3333, lng: 93.6833, boundary: { minLat: 24.3, maxLat: 24.36, minLng: 93.65, maxLng: 93.71 }, municipalCorporation: 'Churachandpur Autonomous District Council', alternateNames: 'Lamka' }] },
      { id: 'mn-thoubal', name: 'Thoubal', headquarters: 'Thoubal', cities: [{ id: 'thoubal', name: 'Thoubal', type: 'Municipal Council', lat: 24.6333, lng: 93.9833, boundary: { minLat: 24.6, maxLat: 24.66, minLng: 93.95, maxLng: 94.01 }, municipalCorporation: 'Thoubal Municipal Council' }] },
      { id: 'mn-bishnupur', name: 'Bishnupur', headquarters: 'Bishnupur', cities: [{ id: 'bishnupur', name: 'Bishnupur', type: 'Municipal Council', lat: 24.6300, lng: 93.7600, boundary: { minLat: 24.6, maxLat: 24.66, minLng: 93.73, maxLng: 93.79 }, municipalCorporation: 'Bishnupur Municipal Council' }] },
      { id: 'mn-kakching', name: 'Kakching', headquarters: 'Kakching', cities: [{ id: 'kakching', name: 'Kakching', type: 'Municipal Council', lat: 24.4833, lng: 93.9833, boundary: { minLat: 24.45, maxLat: 24.51, minLng: 93.95, maxLng: 94.01 }, municipalCorporation: 'Kakching Municipal Council' }] },
      { id: 'mn-senapati', name: 'Senapati', headquarters: 'Senapati', cities: [{ id: 'senapati', name: 'Senapati', type: 'Town', lat: 25.2667, lng: 94.0167, boundary: { minLat: 25.24, maxLat: 25.29, minLng: 93.99, maxLng: 94.04 }, municipalCorporation: 'Senapati ADC' }] },
      { id: 'mn-ukhrul', name: 'Ukhrul', headquarters: 'Ukhrul', cities: [{ id: 'ukhrul', name: 'Ukhrul', type: 'Town', lat: 25.1167, lng: 94.3667, boundary: { minLat: 25.09, maxLat: 25.14, minLng: 94.34, maxLng: 94.39 }, municipalCorporation: 'Ukhrul Autonomous District Council' }] },
      { id: 'mn-chandel', name: 'Chandel', headquarters: 'Chandel', cities: [{ id: 'chandel', name: 'Chandel', type: 'Town', lat: 24.3167, lng: 94.0000, boundary: { minLat: 24.29, maxLat: 24.34, minLng: 93.97, maxLng: 94.03 }, municipalCorporation: 'Chandel ADC' }] },
      { id: 'mn-tamenglong', name: 'Tamenglong', headquarters: 'Tamenglong', cities: [{ id: 'tamenglong', name: 'Tamenglong', type: 'Town', lat: 24.9833, lng: 93.5000, boundary: { minLat: 24.96, maxLat: 25.01, minLng: 93.47, maxLng: 93.53 }, municipalCorporation: 'Tamenglong ADC' }] },
      { id: 'mn-jiribam', name: 'Jiribam', headquarters: 'Jiribam', cities: [{ id: 'jiribam', name: 'Jiribam', type: 'Municipal Council', lat: 24.8000, lng: 93.1200, boundary: { minLat: 24.77, maxLat: 24.83, minLng: 93.09, maxLng: 93.15 }, municipalCorporation: 'Jiribam Municipal Council' }] },
      { id: 'mn-kangpokpi', name: 'Kangpokpi', headquarters: 'Kangpokpi', cities: [{ id: 'kangpokpi', name: 'Kangpokpi', type: 'Town Committee', lat: 25.1500, lng: 93.9700, boundary: { minLat: 25.12, maxLat: 25.18, minLng: 93.94, maxLng: 94.0 }, municipalCorporation: 'Kangpokpi Town Committee' }] },
      { id: 'mn-tengnoupal', name: 'Tengnoupal', headquarters: 'Tengnoupal', cities: [{ id: 'moreh', name: 'Moreh', type: 'Town Committee', lat: 24.2400, lng: 94.3000, boundary: { minLat: 24.21, maxLat: 24.27, minLng: 94.27, maxLng: 94.33 }, municipalCorporation: 'Moreh Town Committee (Border Trade Town)' }] },
      { id: 'mn-kamjong', name: 'Kamjong', headquarters: 'Kamjong', cities: [{ id: 'kamjong', name: 'Kamjong', type: 'Town', lat: 24.9800, lng: 94.5200, boundary: { minLat: 24.95, maxLat: 25.01, minLng: 94.49, maxLng: 94.55 }, municipalCorporation: 'Kamjong Local Administration' }] },
      { id: 'mn-noney', name: 'Noney', headquarters: 'Longmai', cities: [{ id: 'noney', name: 'Noney (Longmai)', type: 'Town', lat: 24.8300, lng: 93.6000, boundary: { minLat: 24.8, maxLat: 24.86, minLng: 93.57, maxLng: 93.63 }, municipalCorporation: 'Noney Local Administration' }] },
      { id: 'mn-pherzawl', name: 'Pherzawl', headquarters: 'Pherzawl', cities: [{ id: 'pherzawl', name: 'Pherzawl', type: 'Town', lat: 24.2700, lng: 93.2000, boundary: { minLat: 24.24, maxLat: 24.3, minLng: 93.17, maxLng: 93.23 }, municipalCorporation: 'Pherzawl Local Administration' }] }
    ]
  },

  // 4. Meghalaya (12 districts)
  {
    id: 'meghalaya',
    name: 'Meghalaya',
    code: 'ML',
    type: 'State',
    alternateNames: 'Abode of the Clouds, Scotland of the East',
    districts: [
      { id: 'ml-east-khasi-hills', name: 'East Khasi Hills', headquarters: 'Shillong', alternateNames: 'Shillong, Scotland of the East', cities: [{ id: 'shillong', name: 'Shillong', type: 'Municipal Board', lat: 25.5788, lng: 91.8933, boundary: { minLat: 25.53, maxLat: 25.63, minLng: 91.84, maxLng: 91.95 }, municipalCorporation: 'Shillong Municipal Board (SMB)', helplinePhone: '0364-2224702', officialPortalUrl: 'https://smb.gov.in', populationDesc: 'Capital of Meghalaya • 27 Wards • Cantonment & Municipal Board', alternateNames: 'Scotland of the East, Shillong Peak' }] },
      { id: 'ml-west-garo-hills', name: 'West Garo Hills', headquarters: 'Tura', cities: [{ id: 'tura', name: 'Tura', type: 'Municipal Board', lat: 25.5138, lng: 90.2033, boundary: { minLat: 25.48, maxLat: 25.55, minLng: 90.17, maxLng: 90.24 }, municipalCorporation: 'Tura Municipal Board', helplinePhone: '03651-222380' }] },
      { id: 'ml-west-jaintia-hills', name: 'West Jaintia Hills', headquarters: 'Jowai', cities: [{ id: 'jowai', name: 'Jowai', type: 'Municipal Board', lat: 25.4500, lng: 92.2000, boundary: { minLat: 25.42, maxLat: 25.48, minLng: 92.17, maxLng: 92.23 }, municipalCorporation: 'Jowai Municipal Board', helplinePhone: '03652-220712' }] },
      { id: 'ml-ri-bhoi', name: 'Ri-Bhoi', headquarters: 'Nongpoh', cities: [{ id: 'nongpoh', name: 'Nongpoh', type: 'Town Committee', lat: 25.9000, lng: 91.8800, boundary: { minLat: 25.87, maxLat: 25.93, minLng: 91.85, maxLng: 91.91 }, municipalCorporation: 'Nongpoh Town Committee' }] },
      { id: 'ml-west-khasi-hills', name: 'West Khasi Hills', headquarters: 'Nongstoin', cities: [{ id: 'nongstoin', name: 'Nongstoin', type: 'Town Committee', lat: 25.5200, lng: 91.2700, boundary: { minLat: 25.49, maxLat: 25.55, minLng: 91.24, maxLng: 91.3 }, municipalCorporation: 'Nongstoin Town Committee' }] },
      { id: 'ml-east-garo-hills', name: 'East Garo Hills', headquarters: 'Williamnagar', cities: [{ id: 'williamnagar', name: 'Williamnagar', type: 'Municipal Board', lat: 25.6000, lng: 90.5800, boundary: { minLat: 25.57, maxLat: 25.63, minLng: 90.55, maxLng: 90.61 }, municipalCorporation: 'Williamnagar Municipal Board' }] },
      { id: 'ml-south-garo-hills', name: 'South Garo Hills', headquarters: 'Baghmara', cities: [{ id: 'baghmara', name: 'Baghmara', type: 'Municipal Board', lat: 25.2000, lng: 90.6300, boundary: { minLat: 25.17, maxLat: 25.23, minLng: 90.6, maxLng: 90.66 }, municipalCorporation: 'Baghmara Municipal Board' }] },
      { id: 'ml-south-west-garo-hills', name: 'South West Garo Hills', headquarters: 'Ampati', cities: [{ id: 'ampati', name: 'Ampati', type: 'Town', lat: 25.4700, lng: 89.9300, boundary: { minLat: 25.44, maxLat: 25.5, minLng: 89.9, maxLng: 89.96 }, municipalCorporation: 'Ampati Town Committee' }] },
      { id: 'ml-south-west-khasi-hills', name: 'South West Khasi Hills', headquarters: 'Mawkyrwat', cities: [{ id: 'mawkyrwat', name: 'Mawkyrwat', type: 'Town', lat: 25.3700, lng: 91.4500, boundary: { minLat: 25.34, maxLat: 25.4, minLng: 91.42, maxLng: 91.48 }, municipalCorporation: 'Mawkyrwat Local Authority' }] },
      { id: 'ml-north-garo-hills', name: 'North Garo Hills', headquarters: 'Resubelpara', cities: [{ id: 'resubelpara', name: 'Resubelpara', type: 'Municipal Board', lat: 25.9000, lng: 90.6000, boundary: { minLat: 25.87, maxLat: 25.93, minLng: 90.57, maxLng: 90.63 }, municipalCorporation: 'Resubelpara Municipal Board' }] },
      { id: 'ml-east-jaintia-hills', name: 'East Jaintia Hills', headquarters: 'Khliehriat', cities: [{ id: 'khliehriat', name: 'Khliehriat', type: 'Town', lat: 25.3500, lng: 92.3700, boundary: { minLat: 25.32, maxLat: 25.38, minLng: 92.34, maxLng: 92.4 }, municipalCorporation: 'Khliehriat Local Authority' }] },
      { id: 'ml-eastern-west-khasi-hills', name: 'Eastern West Khasi Hills', headquarters: 'Mairang', cities: [{ id: 'mairang', name: 'Mairang', type: 'Town Committee', lat: 25.5700, lng: 91.6400, boundary: { minLat: 25.54, maxLat: 25.6, minLng: 91.61, maxLng: 91.67 }, municipalCorporation: 'Mairang Town Committee' }] }
    ]
  },

  // 5. Mizoram (11 districts)
  {
    id: 'mizoram',
    name: 'Mizoram',
    code: 'MZ',
    type: 'State',
    alternateNames: 'Land of the Mizos, Lushai Hills',
    districts: [
      { id: 'mz-aizawl', name: 'Aizawl', headquarters: 'Aizawl', cities: [{ id: 'aizawl', name: 'Aizawl', type: 'Municipal Corporation', lat: 23.7271, lng: 92.7176, boundary: { minLat: 23.67, maxLat: 23.78, minLng: 92.67, maxLng: 92.77 }, municipalCorporation: 'Aizawl Municipal Corporation (AMC)', helplinePhone: '0389-2350221', officialPortalUrl: 'https://amcmizoram.com', populationDesc: 'Capital of Mizoram • 19 Wards • Hill Station City', alternateNames: 'Lushai Capital' }] },
      { id: 'mz-lunglei', name: 'Lunglei', headquarters: 'Lunglei', cities: [{ id: 'lunglei', name: 'Lunglei', type: 'Municipal Council', lat: 22.8900, lng: 92.7400, boundary: { minLat: 22.86, maxLat: 22.92, minLng: 92.71, maxLng: 92.77 }, municipalCorporation: 'Lunglei Municipal Council', helplinePhone: '0372-2324200' }] },
      { id: 'mz-champhai', name: 'Champhai', headquarters: 'Champhai', cities: [{ id: 'champhai', name: 'Champhai', type: 'Town', lat: 23.4700, lng: 93.3300, boundary: { minLat: 23.44, maxLat: 23.5, minLng: 93.3, maxLng: 93.36 }, municipalCorporation: 'Champhai Town Authority' }] },
      { id: 'mz-kolasib', name: 'Kolasib', headquarters: 'Kolasib', cities: [{ id: 'kolasib', name: 'Kolasib', type: 'Town', lat: 24.2300, lng: 92.6800, boundary: { minLat: 24.2, maxLat: 24.26, minLng: 92.65, maxLng: 92.71 }, municipalCorporation: 'Kolasib Town Committee' }] },
      { id: 'mz-serchhip', name: 'Serchhip', headquarters: 'Serchhip', cities: [{ id: 'serchhip', name: 'Serchhip', type: 'Town', lat: 23.3100, lng: 92.8300, boundary: { minLat: 23.28, maxLat: 23.34, minLng: 92.8, maxLng: 92.86 }, municipalCorporation: 'Serchhip Town Committee' }] },
      { id: 'mz-lawngtlai', name: 'Lawngtlai', headquarters: 'Lawngtlai', cities: [{ id: 'lawngtlai', name: 'Lawngtlai', type: 'Town', lat: 22.5300, lng: 92.8900, boundary: { minLat: 22.5, maxLat: 22.56, minLng: 92.86, maxLng: 92.92 }, municipalCorporation: 'Lai Autonomous District Council' }] },
      { id: 'mz-saiha', name: 'Siaha', headquarters: 'Siaha', alternateNames: 'Saiha', cities: [{ id: 'siaha', name: 'Siaha', type: 'Town', lat: 22.4900, lng: 92.9800, boundary: { minLat: 22.46, maxLat: 22.52, minLng: 92.95, maxLng: 93.01 }, municipalCorporation: 'Mara Autonomous District Council', alternateNames: 'Saiha' }] },
      { id: 'mz-mamit', name: 'Mamit', headquarters: 'Mamit', cities: [{ id: 'mamit', name: 'Mamit', type: 'Town', lat: 23.9300, lng: 92.4900, boundary: { minLat: 23.9, maxLat: 23.96, minLng: 92.46, maxLng: 92.52 }, municipalCorporation: 'Mamit Town Committee' }] },
      { id: 'mz-saitual', name: 'Saitual', headquarters: 'Saitual', cities: [{ id: 'saitual', name: 'Saitual', type: 'Town', lat: 23.9700, lng: 92.9500, boundary: { minLat: 23.94, maxLat: 24.0, minLng: 92.92, maxLng: 92.98 }, municipalCorporation: 'Saitual Town Committee' }] },
      { id: 'mz-khawzawl', name: 'Khawzawl', headquarters: 'Khawzawl', cities: [{ id: 'khawzawl', name: 'Khawzawl', type: 'Town', lat: 23.5300, lng: 93.1800, boundary: { minLat: 23.5, maxLat: 23.56, minLng: 93.15, maxLng: 93.21 }, municipalCorporation: 'Khawzawl Town Committee' }] },
      { id: 'mz-hnahthial', name: 'Hnahthial', headquarters: 'Hnahthial', cities: [{ id: 'hnahthial', name: 'Hnahthial', type: 'Town', lat: 22.9700, lng: 92.9300, boundary: { minLat: 22.94, maxLat: 23.0, minLng: 92.9, maxLng: 92.96 }, municipalCorporation: 'Hnahthial Town Committee' }] }
    ]
  },

  // 6. Nagaland (16 districts)
  {
    id: 'nagaland',
    name: 'Nagaland',
    code: 'NL',
    type: 'State',
    alternateNames: 'Land of Festivals, Naga Hills',
    districts: [
      { id: 'nl-kohima', name: 'Kohima', headquarters: 'Kohima', cities: [{ id: 'kohima', name: 'Kohima', type: 'Municipal Council', lat: 25.6751, lng: 94.1086, boundary: { minLat: 25.63, maxLat: 25.72, minLng: 94.06, maxLng: 94.15 }, municipalCorporation: 'Kohima Municipal Council (KMC)', helplinePhone: '0370-2290351', officialPortalUrl: 'https://kmc.nagaland.gov.in', populationDesc: 'Capital of Nagaland • 19 Wards • Smart City Kohima', alternateNames: 'Bara Basti' }] },
      { id: 'nl-dimapur', name: 'Dimapur', headquarters: 'Dimapur', alternateNames: 'Commercial Capital of Nagaland', cities: [{ id: 'dimapur', name: 'Dimapur', type: 'Municipal Council', lat: 25.9094, lng: 93.7266, boundary: { minLat: 25.86, maxLat: 25.95, minLng: 93.68, maxLng: 93.77 }, municipalCorporation: 'Dimapur Municipal Council (DMC)', helplinePhone: '03862-232610', officialPortalUrl: 'https://dmc.nagaland.gov.in', populationDesc: 'Gateway of Nagaland • 23 Wards', alternateNames: 'Commercial Capital' }] },
      { id: 'nl-mokokchung', name: 'Mokokchung', headquarters: 'Mokokchung', cities: [{ id: 'mokokchung', name: 'Mokokchung', type: 'Municipal Council', lat: 26.3256, lng: 94.5203, boundary: { minLat: 26.29, maxLat: 26.36, minLng: 94.48, maxLng: 94.56 }, municipalCorporation: 'Mokokchung Municipal Council', helplinePhone: '0369-2226245' }] },
      { id: 'nl-tuensang', name: 'Tuensang', headquarters: 'Tuensang', cities: [{ id: 'tuensang', name: 'Tuensang', type: 'Town Council', lat: 26.2800, lng: 94.8300, boundary: { minLat: 26.25, maxLat: 26.31, minLng: 94.8, maxLng: 94.86 }, municipalCorporation: 'Tuensang Town Council' }] },
      { id: 'nl-mon', name: 'Mon', headquarters: 'Mon', cities: [{ id: 'mon', name: 'Mon', type: 'Town Council', lat: 26.7500, lng: 95.1000, boundary: { minLat: 26.72, maxLat: 26.78, minLng: 95.07, maxLng: 95.13 }, municipalCorporation: 'Mon Town Council' }] },
      { id: 'nl-wokha', name: 'Wokha', headquarters: 'Wokha', cities: [{ id: 'wokha', name: 'Wokha', type: 'Town Council', lat: 26.1000, lng: 94.2700, boundary: { minLat: 26.07, maxLat: 26.13, minLng: 94.24, maxLng: 94.3 }, municipalCorporation: 'Wokha Town Council' }] },
      { id: 'nl-zunheboto', name: 'Zunheboto', headquarters: 'Zunheboto', cities: [{ id: 'zunheboto', name: 'Zunheboto', type: 'Town Council', lat: 25.9700, lng: 94.5200, boundary: { minLat: 25.94, maxLat: 26.0, minLng: 94.49, maxLng: 94.55 }, municipalCorporation: 'Zunheboto Town Council' }] },
      { id: 'nl-phek', name: 'Phek', headquarters: 'Phek', cities: [{ id: 'phek', name: 'Phek', type: 'Town Council', lat: 25.6800, lng: 94.5000, boundary: { minLat: 25.65, maxLat: 25.71, minLng: 94.47, maxLng: 94.53 }, municipalCorporation: 'Phek Town Council' }] },
      { id: 'nl-kiphire', name: 'Kiphire', headquarters: 'Kiphire', cities: [{ id: 'kiphire', name: 'Kiphire', type: 'Town Council', lat: 25.9000, lng: 94.7800, boundary: { minLat: 25.87, maxLat: 25.93, minLng: 94.75, maxLng: 94.81 }, municipalCorporation: 'Kiphire Town Council' }] },
      { id: 'nl-longleng', name: 'Longleng', headquarters: 'Longleng', cities: [{ id: 'longleng', name: 'Longleng', type: 'Town Council', lat: 26.4800, lng: 94.8000, boundary: { minLat: 26.45, maxLat: 26.51, minLng: 94.77, maxLng: 94.83 }, municipalCorporation: 'Longleng Town Council' }] },
      { id: 'nl-peren', name: 'Peren', headquarters: 'Peren', cities: [{ id: 'peren', name: 'Peren', type: 'Town Council', lat: 25.5200, lng: 93.7300, boundary: { minLat: 25.49, maxLat: 25.55, minLng: 93.7, maxLng: 93.76 }, municipalCorporation: 'Peren Town Council' }] },
      { id: 'nl-noklak', name: 'Noklak', headquarters: 'Noklak', cities: [{ id: 'noklak', name: 'Noklak', type: 'Town Council', lat: 26.2000, lng: 95.0000, boundary: { minLat: 26.17, maxLat: 26.23, minLng: 94.97, maxLng: 95.03 }, municipalCorporation: 'Noklak Town Council' }] },
      { id: 'nl-chumoukedima', name: 'Chümoukedima', headquarters: 'Chümoukedima', alternateNames: 'Chumukedima', cities: [{ id: 'chumoukedima', name: 'Chümoukedima', type: 'Town Council', lat: 25.8000, lng: 93.7700, boundary: { minLat: 25.77, maxLat: 25.83, minLng: 93.74, maxLng: 93.8 }, municipalCorporation: 'Chümoukedima Town Council' }] },
      { id: 'nl-niuland', name: 'Niuland', headquarters: 'Niuland', cities: [{ id: 'niuland', name: 'Niuland', type: 'Town Council', lat: 25.9800, lng: 93.9000, boundary: { minLat: 25.95, maxLat: 26.01, minLng: 93.87, maxLng: 93.93 }, municipalCorporation: 'Niuland Town Council' }] },
      { id: 'nl-tsminyu', name: 'Tseminyü', headquarters: 'Tseminyü', cities: [{ id: 'tseminyu', name: 'Tseminyü', type: 'Town Council', lat: 25.9000, lng: 94.2000, boundary: { minLat: 25.87, maxLat: 25.93, minLng: 94.17, maxLng: 94.23 }, municipalCorporation: 'Tseminyü Town Council' }] },
      { id: 'nl-shamator', name: 'Shamator', headquarters: 'Shamator', cities: [{ id: 'shamator', name: 'Shamator', type: 'Town Council', lat: 26.0500, lng: 94.8800, boundary: { minLat: 26.02, maxLat: 26.08, minLng: 94.85, maxLng: 94.91 }, municipalCorporation: 'Shamator Town Council' }] }
    ]
  },

  // 7. Sikkim (6 districts)
  {
    id: 'sikkim',
    name: 'Sikkim',
    code: 'SK',
    type: 'State',
    alternateNames: 'Denzong, Himalayan Kingdom',
    districts: [
      { id: 'sk-gangtok', name: 'Gangtok', headquarters: 'Gangtok', alternateNames: 'East Sikkim', cities: [{ id: 'gangtok', name: 'Gangtok', type: 'Municipal Corporation', lat: 27.3389, lng: 88.6065, boundary: { minLat: 27.3, maxLat: 27.38, minLng: 88.56, maxLng: 88.65 }, municipalCorporation: 'Gangtok Municipal Corporation (GMC)', helplinePhone: '03592-202758', officialPortalUrl: 'https://gmcsikkim.in', populationDesc: 'Capital of Sikkim • 19 Wards • Hill City', alternateNames: 'East Sikkim' }] },
      { id: 'sk-namchi', name: 'Namchi', headquarters: 'Namchi', alternateNames: 'South Sikkim', cities: [{ id: 'namchi', name: 'Namchi', type: 'Municipal Council', lat: 27.1667, lng: 88.3500, boundary: { minLat: 27.14, maxLat: 27.19, minLng: 88.32, maxLng: 88.38 }, municipalCorporation: 'Namchi Municipal Council', helplinePhone: '03595-254100' }] },
      { id: 'sk-gyalshing', name: 'Gyalshing', headquarters: 'Gyalshing', alternateNames: 'West Sikkim, Geyzing', cities: [{ id: 'gyalshing', name: 'Gyalshing (Geyzing)', type: 'Municipal Council', lat: 27.2833, lng: 88.2500, boundary: { minLat: 27.25, maxLat: 27.31, minLng: 88.22, maxLng: 88.28 }, municipalCorporation: 'Gyalshing Municipal Council' }] },
      { id: 'sk-mangan', name: 'Mangan', headquarters: 'Mangan', alternateNames: 'North Sikkim', cities: [{ id: 'mangan', name: 'Mangan', type: 'Nagar Panchayat', lat: 27.5167, lng: 88.5333, boundary: { minLat: 27.49, maxLat: 27.54, minLng: 88.51, maxLng: 88.56 }, municipalCorporation: 'Mangan Nagar Panchayat' }] },
      { id: 'sk-pakyong', name: 'Pakyong', headquarters: 'Pakyong', cities: [{ id: 'pakyong', name: 'Pakyong', type: 'Nagar Panchayat', lat: 27.2300, lng: 88.5900, boundary: { minLat: 27.2, maxLat: 27.26, minLng: 88.56, maxLng: 88.62 }, municipalCorporation: 'Pakyong Nagar Panchayat (Airport Town)' }] },
      { id: 'sk-soreng', name: 'Soreng', headquarters: 'Soreng', cities: [{ id: 'soreng', name: 'Soreng', type: 'Nagar Panchayat', lat: 27.1700, lng: 88.2000, boundary: { minLat: 27.14, maxLat: 27.2, minLng: 88.17, maxLng: 88.23 }, municipalCorporation: 'Soreng Nagar Panchayat' }] }
    ]
  },

  // 8. Tripura (8 districts)
  {
    id: 'tripura',
    name: 'Tripura',
    code: 'TR',
    type: 'State',
    alternateNames: 'Hill Tippera, Twipra',
    districts: [
      { id: 'tr-west-tripura', name: 'West Tripura', headquarters: 'Agartala', cities: [{ id: 'agartala', name: 'Agartala', type: 'Municipal Corporation', lat: 23.8315, lng: 91.2868, boundary: { minLat: 23.78, maxLat: 23.88, minLng: 91.24, maxLng: 91.34 }, municipalCorporation: 'Agartala Municipal Corporation (AMC)', helplinePhone: '0381-2325507', officialPortalUrl: 'https://agartalacity.tripura.gov.in', populationDesc: 'Capital of Tripura • 49 Wards • Second Largest City in NE', alternateNames: 'Agartala City' }] },
      { id: 'tr-gomati', name: 'Gomati', headquarters: 'Udaipur', alternateNames: 'Udaipur Tripura', cities: [{ id: 'udaipur-tr', name: 'Udaipur', type: 'Municipal Council', lat: 23.5333, lng: 91.4833, boundary: { minLat: 23.5, maxLat: 23.56, minLng: 91.45, maxLng: 91.51 }, municipalCorporation: 'Udaipur Municipal Council', helplinePhone: '03821-222230', alternateNames: 'City of Lakes Tripura, Radhakishorepur' }] },
      { id: 'tr-dhalai', name: 'Dhalai', headquarters: 'Ambassa', cities: [{ id: 'ambassa', name: 'Ambassa', type: 'Municipal Council', lat: 23.9200, lng: 91.8500, boundary: { minLat: 23.89, maxLat: 23.95, minLng: 91.82, maxLng: 91.88 }, municipalCorporation: 'Ambassa Municipal Council' }] },
      { id: 'tr-north-tripura', name: 'North Tripura', headquarters: 'Dharmanagar', cities: [{ id: 'dharmanagar', name: 'Dharmanagar', type: 'Municipal Council', lat: 24.3700, lng: 92.1700, boundary: { minLat: 24.34, maxLat: 24.4, minLng: 92.14, maxLng: 92.2 }, municipalCorporation: 'Dharmanagar Municipal Council' }] },
      { id: 'tr-south-tripura', name: 'South Tripura', headquarters: 'Belonia', cities: [{ id: 'belonia', name: 'Belonia', type: 'Municipal Council', lat: 23.2500, lng: 91.4500, boundary: { minLat: 23.22, maxLat: 23.28, minLng: 91.42, maxLng: 91.48 }, municipalCorporation: 'Belonia Municipal Council' }] },
      { id: 'tr-khowai', name: 'Khowai', headquarters: 'Khowai', cities: [{ id: 'khowai', name: 'Khowai', type: 'Municipal Council', lat: 24.0700, lng: 91.6000, boundary: { minLat: 24.04, maxLat: 24.1, minLng: 91.57, maxLng: 91.63 }, municipalCorporation: 'Khowai Municipal Council' }] },
      { id: 'tr-sepahijala', name: 'Sepahijala', headquarters: 'Bishramganj', cities: [{ id: 'bishalgarh', name: 'Bishalgarh', type: 'Municipal Council', lat: 23.6800, lng: 91.3000, boundary: { minLat: 23.65, maxLat: 23.71, minLng: 91.27, maxLng: 91.33 }, municipalCorporation: 'Bishalgarh Municipal Council' }] },
      { id: 'tr-unakoti', name: 'Unakoti', headquarters: 'Kailashahar', cities: [{ id: 'kailashahar', name: 'Kailashahar', type: 'Municipal Council', lat: 24.3300, lng: 92.0000, boundary: { minLat: 24.3, maxLat: 24.36, minLng: 91.97, maxLng: 92.03 }, municipalCorporation: 'Kailashahar Municipal Council' }] }
    ]
  }
];
