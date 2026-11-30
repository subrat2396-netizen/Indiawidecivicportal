// West and Central Zones: Goa, Gujarat, Maharashtra, Madhya Pradesh, Chhattisgarh, Dadra & Nagar Haveli and Daman & Diu
// Source: Local Government Directory (LGD), Census of India

module.exports = [
  // 1. Goa (2 districts)
  {
    id: 'goa',
    name: 'Goa',
    code: 'GA',
    type: 'State',
    alternateNames: 'Goa State',
    districts: [
      { id: 'ga-north-goa', name: 'North Goa', headquarters: 'Panaji', alternateNames: 'Panjim', cities: [{ id: 'panaji', name: 'Panaji', type: 'Municipal Corporation', lat: 15.4909, lng: 73.8278, boundary: { minLat: 15.42, maxLat: 15.56, minLng: 73.76, maxLng: 73.9 }, municipalCorporation: 'Corporation of the City of Panaji (CCP)', helplinePhone: '0832-2223339', officialPortalUrl: 'https://ccpgoa.com', populationDesc: 'State Capital of Goa' }] },
      { id: 'ga-south-goa', name: 'South Goa', headquarters: 'Margao', alternateNames: 'Madgaon', cities: [{ id: 'margao', name: 'Margao', type: 'Municipal Council', lat: 15.2832, lng: 73.9862, boundary: { minLat: 15.22, maxLat: 15.35, minLng: 73.92, maxLng: 74.05 }, municipalCorporation: 'Margao Municipal Council (MMC)', helplinePhone: '0832-2712201', officialPortalUrl: 'https://margaomunicipalcouncil.com' }] }
    ]
  },

  // 2. Gujarat (33 districts)
  {
    id: 'gujarat',
    name: 'Gujarat',
    code: 'GJ',
    type: 'State',
    alternateNames: 'GJ, Gujarat State',
    districts: [
      { id: 'gj-ahmedabad', name: 'Ahmedabad', headquarters: 'Ahmedabad', alternateNames: 'Amdavad', cities: [{ id: 'ahmedabad', name: 'Ahmedabad', type: 'Municipal Corporation', lat: 23.0225, lng: 72.5714, boundary: { minLat: 22.88, maxLat: 23.18, minLng: 72.42, maxLng: 72.72 }, municipalCorporation: 'Amdavad Municipal Corporation (AMC)', helplinePhone: '155303 / 079-25391811', officialPortalUrl: 'https://ahmedabadcity.gov.in', populationDesc: '8.4 Million Citizens • 48 Wards' }] },
      { id: 'gj-amreli', name: 'Amreli', headquarters: 'Amreli', cities: [{ id: 'amreli', name: 'Amreli', type: 'Municipality', lat: 21.6032, lng: 71.2221, boundary: { minLat: 21.54, maxLat: 21.68, minLng: 71.15, maxLng: 71.3 }, municipalCorporation: 'Amreli Municipality', helplinePhone: '02792-222001', officialPortalUrl: 'https://amreli.gujarat.gov.in' }] },
      { id: 'gj-anand', name: 'Anand', headquarters: 'Anand', alternateNames: 'Milk Capital of India', cities: [{ id: 'anand', name: 'Anand', type: 'Municipality', lat: 22.5645, lng: 72.9289, boundary: { minLat: 22.48, maxLat: 22.64, minLng: 72.85, maxLng: 73.0 }, municipalCorporation: 'Anand Municipality', helplinePhone: '02692-250001', officialPortalUrl: 'https://anand.gujarat.gov.in' }] },
      { id: 'gj-aravalli', name: 'Aravalli', headquarters: 'Modasa', cities: [{ id: 'modasa', name: 'Modasa', type: 'Municipality', lat: 23.4633, lng: 73.2989, boundary: { minLat: 23.4, maxLat: 23.53, minLng: 73.22, maxLng: 73.37 }, municipalCorporation: 'Modasa Municipality', helplinePhone: '02774-242001', officialPortalUrl: 'https://arvalli.gujarat.gov.in' }] },
      { id: 'gj-banaskantha', name: 'Banaskantha', headquarters: 'Palanpur', alternateNames: 'Banas Kantha', cities: [{ id: 'palanpur', name: 'Palanpur', type: 'Municipality', lat: 24.1725, lng: 72.4342, boundary: { minLat: 24.1, maxLat: 24.25, minLng: 72.36, maxLng: 72.51 }, municipalCorporation: 'Palanpur Municipality', helplinePhone: '02742-252001', officialPortalUrl: 'https://banaskantha.gujarat.gov.in' }] },
      { id: 'gj-bharuch', name: 'Bharuch', headquarters: 'Bharuch', alternateNames: 'Broach', cities: [{ id: 'bharuch', name: 'Bharuch', type: 'Municipality', lat: 21.7051, lng: 72.9959, boundary: { minLat: 21.64, maxLat: 21.78, minLng: 72.92, maxLng: 73.07 }, municipalCorporation: 'Bharuch Municipality', helplinePhone: '02642-242001', officialPortalUrl: 'https://bharuch.gujarat.gov.in' }] },
      { id: 'gj-bhavnagar', name: 'Bhavnagar', headquarters: 'Bhavnagar', cities: [{ id: 'bhavnagar', name: 'Bhavnagar', type: 'Municipal Corporation', lat: 21.7645, lng: 72.1519, boundary: { minLat: 21.68, maxLat: 21.85, minLng: 72.06, maxLng: 72.24 }, municipalCorporation: 'Bhavnagar Municipal Corporation (BMC)', helplinePhone: '0278-2424801', officialPortalUrl: 'https://bmcgujarat.com' }] },
      { id: 'gj-botad', name: 'Botad', headquarters: 'Botad', cities: [{ id: 'botad', name: 'Botad', type: 'Municipality', lat: 22.1706, lng: 71.6667, boundary: { minLat: 22.1, maxLat: 22.24, minLng: 71.59, maxLng: 71.74 }, municipalCorporation: 'Botad Municipality', helplinePhone: '02849-222001', officialPortalUrl: 'https://botad.gujarat.gov.in' }] },
      { id: 'gj-chhota-udepur', name: 'Chhota Udaipur', headquarters: 'Chhota Udaipur', cities: [{ id: 'chhota-udepur', name: 'Chhota Udaipur', type: 'Municipality', lat: 22.3108, lng: 74.0119, boundary: { minLat: 22.24, maxLat: 22.38, minLng: 73.94, maxLng: 74.08 }, municipalCorporation: 'Chhota Udepur Municipality', helplinePhone: '02669-232001', officialPortalUrl: 'https://chhotaudepur.gujarat.gov.in' }] },
      { id: 'gj-dahod', name: 'Dahod', headquarters: 'Dahod', alternateNames: 'Dohad', cities: [{ id: 'dahod', name: 'Dahod', type: 'Municipality', lat: 22.8319, lng: 74.2558, boundary: { minLat: 22.76, maxLat: 22.9, minLng: 74.18, maxLng: 74.33 }, municipalCorporation: 'Dahod Municipality', helplinePhone: '02673-220001', officialPortalUrl: 'https://dahod.gujarat.gov.in' }] },
      { id: 'gj-dang', name: 'Dang', headquarters: 'Ahwa', alternateNames: 'The Dangs', cities: [{ id: 'ahwa', name: 'Ahwa', type: 'Nagar Panchayat', lat: 20.7583, lng: 73.6847, boundary: { minLat: 20.7, maxLat: 20.82, minLng: 73.62, maxLng: 73.75 }, municipalCorporation: 'Ahwa Gram Panchayat Admin', helplinePhone: '02631-220001', officialPortalUrl: 'https://dangs.gujarat.gov.in' }] },
      { id: 'gj-devbhumi-dwarka', name: 'Devbhumi Dwarka', headquarters: 'Khambhalia', alternateNames: 'Dwarka', cities: [{ id: 'dwarka', name: 'Dwarka', type: 'Municipality', lat: 22.2442, lng: 68.9685, boundary: { minLat: 22.18, maxLat: 22.31, minLng: 68.9, maxLng: 69.04 }, municipalCorporation: 'Dwarka Municipality', helplinePhone: '02892-234001', officialPortalUrl: 'https://devbhumidwarka.gujarat.gov.in' }] },
      { id: 'gj-gandhinagar', name: 'Gandhinagar', headquarters: 'Gandhinagar', cities: [{ id: 'gandhinagar', name: 'Gandhinagar', type: 'Municipal Corporation', lat: 23.2156, lng: 72.6369, boundary: { minLat: 23.12, maxLat: 23.3, minLng: 72.54, maxLng: 72.74 }, municipalCorporation: 'Gandhinagar Municipal Corporation (GMC)', helplinePhone: '079-23220440', officialPortalUrl: 'https://gmc.gujarat.gov.in', populationDesc: 'State Capital of Gujarat' }] },
      { id: 'gj-gir-somnath', name: 'Gir Somnath', headquarters: 'Veraval', alternateNames: 'Veraval Somnath', cities: [{ id: 'veraval', name: 'Veraval', type: 'Municipality', lat: 20.9000, lng: 70.3667, boundary: { minLat: 20.84, maxLat: 20.98, minLng: 70.3, maxLng: 70.44 }, municipalCorporation: 'Veraval Patan Joint Municipality', helplinePhone: '02876-220001', officialPortalUrl: 'https://girsomnath.gujarat.gov.in' }] },
      { id: 'gj-jamnagar', name: 'Jamnagar', headquarters: 'Jamnagar', alternateNames: 'Nawanagar', cities: [{ id: 'jamnagar', name: 'Jamnagar', type: 'Municipal Corporation', lat: 22.4707, lng: 70.0577, boundary: { minLat: 22.38, maxLat: 22.56, minLng: 69.96, maxLng: 70.15 }, municipalCorporation: 'Jamnagar Municipal Corporation (JMC)', helplinePhone: '0288-2550241', officialPortalUrl: 'https://mcjamnagar.com' }] },
      { id: 'gj-junagadh', name: 'Junagadh', headquarters: 'Junagadh', cities: [{ id: 'junagadh', name: 'Junagadh', type: 'Municipal Corporation', lat: 21.5222, lng: 70.4579, boundary: { minLat: 21.44, maxLat: 21.6, minLng: 70.38, maxLng: 70.54 }, municipalCorporation: 'Junagadh Municipal Corporation', helplinePhone: '0285-2650001', officialPortalUrl: 'https://junagadhmunicipal.org' }] },
      { id: 'gj-kheda', name: 'Kheda', headquarters: 'Nadiad', alternateNames: 'Nadiad', cities: [{ id: 'nadiad', name: 'Nadiad', type: 'Municipality', lat: 22.6916, lng: 72.8634, boundary: { minLat: 22.62, maxLat: 22.76, minLng: 72.79, maxLng: 72.94 }, municipalCorporation: 'Nadiad Municipality', helplinePhone: '0268-2520001', officialPortalUrl: 'https://kheda.gujarat.gov.in' }] },
      { id: 'gj-kutch', name: 'Kutch', headquarters: 'Bhuj', alternateNames: 'Kachchh', cities: [{ id: 'bhuj', name: 'Bhuj', type: 'Municipality', lat: 23.2420, lng: 69.6669, boundary: { minLat: 23.16, maxLat: 23.32, minLng: 69.58, maxLng: 69.75 }, municipalCorporation: 'Bhuj Municipality', helplinePhone: '02832-250001', officialPortalUrl: 'https://kutch.gujarat.gov.in' }] },
      { id: 'gj-mahisagar', name: 'Mahisagar', headquarters: 'Lunawada', cities: [{ id: 'lunawada', name: 'Lunawada', type: 'Municipality', lat: 23.1333, lng: 73.6167, boundary: { minLat: 23.07, maxLat: 23.2, minLng: 73.55, maxLng: 73.68 }, municipalCorporation: 'Lunawada Municipality', helplinePhone: '02674-250001', officialPortalUrl: 'https://mahisagar.gujarat.gov.in' }] },
      { id: 'gj-mehsana', name: 'Mehsana', headquarters: 'Mehsana', alternateNames: 'Mahesana', cities: [{ id: 'mehsana', name: 'Mehsana', type: 'Municipality', lat: 23.5880, lng: 72.3693, boundary: { minLat: 23.51, maxLat: 23.66, minLng: 72.29, maxLng: 72.44 }, municipalCorporation: 'Mehsana Municipality', helplinePhone: '02762-220001', officialPortalUrl: 'https://mehsana.gujarat.gov.in' }] },
      { id: 'gj-morbi', name: 'Morbi', headquarters: 'Morbi', alternateNames: 'Morvi', cities: [{ id: 'morbi', name: 'Morbi', type: 'Municipality', lat: 22.8173, lng: 70.8377, boundary: { minLat: 22.74, maxLat: 22.89, minLng: 70.76, maxLng: 70.92 }, municipalCorporation: 'Morbi Municipality', helplinePhone: '02822-220001', officialPortalUrl: 'https://morbi.gujarat.gov.in' }] },
      { id: 'gj-narmada', name: 'Narmada', headquarters: 'Rajpipla', cities: [{ id: 'rajpipla', name: 'Rajpipla', type: 'Municipality', lat: 21.8719, lng: 73.5028, boundary: { minLat: 21.8, maxLat: 21.94, minLng: 73.43, maxLng: 73.57 }, municipalCorporation: 'Rajpipla Municipality', helplinePhone: '02640-220001', officialPortalUrl: 'https://narmada.gujarat.gov.in' }] },
      { id: 'gj-navsari', name: 'Navsari', headquarters: 'Navsari', cities: [{ id: 'navsari', name: 'Navsari', type: 'Municipality', lat: 20.9500, lng: 72.9333, boundary: { minLat: 20.88, maxLat: 21.02, minLng: 72.86, maxLng: 73.01 }, municipalCorporation: 'Navsari Municipality', helplinePhone: '02637-250001', officialPortalUrl: 'https://navsari.gujarat.gov.in' }] },
      { id: 'gj-panchmahal', name: 'Panchmahal', headquarters: 'Godhra', alternateNames: 'Godhra', cities: [{ id: 'godhra', name: 'Godhra', type: 'Municipality', lat: 22.7756, lng: 73.6149, boundary: { minLat: 22.7, maxLat: 22.85, minLng: 73.54, maxLng: 73.69 }, municipalCorporation: 'Godhra Municipality', helplinePhone: '02672-242001', officialPortalUrl: 'https://panchmahals.gujarat.gov.in' }] },
      { id: 'gj-patan', name: 'Patan', headquarters: 'Patan', cities: [{ id: 'patan', name: 'Patan', type: 'Municipality', lat: 23.8493, lng: 72.1266, boundary: { minLat: 23.78, maxLat: 23.92, minLng: 72.05, maxLng: 72.2 }, municipalCorporation: 'Patan Municipality', helplinePhone: '02766-220001', officialPortalUrl: 'https://patan.gujarat.gov.in' }] },
      { id: 'gj-porbandar', name: 'Porbandar', headquarters: 'Porbandar', alternateNames: 'Birthplace of Mahatma Gandhi', cities: [{ id: 'porbandar', name: 'Porbandar', type: 'Municipality', lat: 21.6417, lng: 69.6293, boundary: { minLat: 21.57, maxLat: 21.71, minLng: 69.56, maxLng: 69.7 }, municipalCorporation: 'Porbandar Municipality', helplinePhone: '0286-2242001', officialPortalUrl: 'https://porbandar.gujarat.gov.in' }] },
      { id: 'gj-rajkot', name: 'Rajkot', headquarters: 'Rajkot', cities: [{ id: 'rajkot', name: 'Rajkot', type: 'Municipal Corporation', lat: 22.3039, lng: 70.8022, boundary: { minLat: 22.2, maxLat: 22.42, minLng: 70.7, maxLng: 70.92 }, municipalCorporation: 'Rajkot Municipal Corporation (RMC)', helplinePhone: '0281-2224241', officialPortalUrl: 'https://rmc.gov.in' }] },
      { id: 'gj-sabarkantha', name: 'Sabarkantha', headquarters: 'Himmatnagar', cities: [{ id: 'himmatnagar', name: 'Himmatnagar', type: 'Municipality', lat: 23.5977, lng: 72.9642, boundary: { minLat: 23.52, maxLat: 23.67, minLng: 72.89, maxLng: 73.04 }, municipalCorporation: 'Himmatnagar Municipality', helplinePhone: '02772-240001', officialPortalUrl: 'https://sabarkantha.gujarat.gov.in' }] },
      { id: 'gj-surat', name: 'Surat', headquarters: 'Surat', alternateNames: 'Diamond City, Silk City', cities: [{ id: 'surat', name: 'Surat', type: 'Municipal Corporation', lat: 21.1702, lng: 72.8311, boundary: { minLat: 21.05, maxLat: 21.32, minLng: 72.7, maxLng: 72.98 }, municipalCorporation: 'Surat Municipal Corporation (SMC)', helplinePhone: '0261-2423751', officialPortalUrl: 'https://suratmunicipal.gov.in', populationDesc: '6.9 Million Citizens • 30 Wards • 8 Zones' }] },
      { id: 'gj-surendranagar', name: 'Surendranagar', headquarters: 'Surendranagar Dudhrej', cities: [{ id: 'surendranagar', name: 'Surendranagar', type: 'Municipality', lat: 22.7278, lng: 71.6378, boundary: { minLat: 22.65, maxLat: 22.8, minLng: 71.56, maxLng: 71.71 }, municipalCorporation: 'Surendranagar Dudhrej Municipality', helplinePhone: '02752-220001', officialPortalUrl: 'https://surendranagar.gujarat.gov.in' }] },
      { id: 'gj-tapi', name: 'Tapi', headquarters: 'Vyara', cities: [{ id: 'vyara', name: 'Vyara', type: 'Municipality', lat: 21.1167, lng: 73.4000, boundary: { minLat: 21.05, maxLat: 21.19, minLng: 73.33, maxLng: 73.47 }, municipalCorporation: 'Vyara Municipality', helplinePhone: '02626-220001', officialPortalUrl: 'https://tapi.gujarat.gov.in' }] },
      { id: 'gj-vadodara', name: 'Vadodara', headquarters: 'Vadodara', alternateNames: 'Baroda', cities: [{ id: 'vadodara', name: 'Vadodara', type: 'Municipal Corporation', lat: 22.3072, lng: 73.1812, boundary: { minLat: 22.2, maxLat: 22.42, minLng: 73.08, maxLng: 73.28 }, municipalCorporation: 'Vadodara Municipal Corporation (VMC)', helplinePhone: '0265-2433111', officialPortalUrl: 'https://vmc.gov.in' }] },
      { id: 'gj-valsad', name: 'Valsad', headquarters: 'Valsad', alternateNames: 'Bulsar', cities: [{ id: 'valsad', name: 'Valsad', type: 'Municipality', lat: 20.6100, lng: 72.9300, boundary: { minLat: 20.53, maxLat: 20.68, minLng: 72.86, maxLng: 73.01 }, municipalCorporation: 'Valsad Municipality', helplinePhone: '02632-253001', officialPortalUrl: 'https://valsad.gujarat.gov.in' }] }
    ]
  },

  // 3. Maharashtra (36 districts)
  {
    id: 'maharashtra',
    name: 'Maharashtra',
    code: 'MH',
    type: 'State',
    alternateNames: 'MH, Maharashtra State',
    districts: [
      { id: 'mh-ahmednagar', name: 'Ahilyanagar', headquarters: 'Ahilyanagar', alternateNames: 'Ahmednagar', cities: [{ id: 'ahmednagar', name: 'Ahilyanagar', type: 'Municipal Corporation', lat: 19.0948, lng: 74.7479, boundary: { minLat: 19.01, maxLat: 19.18, minLng: 74.67, maxLng: 74.83 }, municipalCorporation: 'Ahilyanagar Municipal Corporation', helplinePhone: '0241-2342001', officialPortalUrl: 'https://ahmednagar.nic.in' }] },
      { id: 'mh-akola', name: 'Akola', headquarters: 'Akola', cities: [{ id: 'akola', name: 'Akola', type: 'Municipal Corporation', lat: 20.7002, lng: 77.0082, boundary: { minLat: 20.62, maxLat: 20.78, minLng: 76.92, maxLng: 77.1 }, municipalCorporation: 'Akola Municipal Corporation', helplinePhone: '0724-2434001', officialPortalUrl: 'https://akola.nic.in' }] },
      { id: 'mh-amravati', name: 'Amravati', headquarters: 'Amravati', cities: [{ id: 'amravati', name: 'Amravati', type: 'Municipal Corporation', lat: 20.9374, lng: 77.7796, boundary: { minLat: 20.85, maxLat: 21.02, minLng: 77.7, maxLng: 77.86 }, municipalCorporation: 'Amravati Municipal Corporation', helplinePhone: '0721-2672001', officialPortalUrl: 'https://amravati.nic.in' }] },
      { id: 'mh-chhatrapati-sambhajinagar', name: 'Chhatrapati Sambhajinagar', headquarters: 'Chhatrapati Sambhajinagar', alternateNames: 'Aurangabad', cities: [{ id: 'aurangabad-mh', name: 'Chhatrapati Sambhajinagar', type: 'Municipal Corporation', lat: 19.8762, lng: 75.3433, boundary: { minLat: 19.78, maxLat: 19.96, minLng: 75.25, maxLng: 75.44 }, municipalCorporation: 'Chhatrapati Sambhajinagar Municipal Corporation (CSMC)', helplinePhone: '0240-2333536', officialPortalUrl: 'https://aurangabad.gov.in' }] },
      { id: 'mh-beed', name: 'Beed', headquarters: 'Beed', cities: [{ id: 'beed', name: 'Beed', type: 'Municipal Council', lat: 18.9894, lng: 75.7601, boundary: { minLat: 18.92, maxLat: 19.06, minLng: 75.69, maxLng: 75.83 }, municipalCorporation: 'Beed Municipal Council', helplinePhone: '02442-222001', officialPortalUrl: 'https://beed.gov.in' }] },
      { id: 'mh-bhandara', name: 'Bhandara', headquarters: 'Bhandara', cities: [{ id: 'bhandara', name: 'Bhandara', type: 'Municipal Council', lat: 21.1667, lng: 79.6500, boundary: { minLat: 21.1, maxLat: 21.24, minLng: 79.58, maxLng: 79.72 }, municipalCorporation: 'Bhandara Municipal Council', helplinePhone: '07184-252001', officialPortalUrl: 'https://bhandara.gov.in' }] },
      { id: 'mh-buldhana', name: 'Buldhana', headquarters: 'Buldhana', alternateNames: 'Buldana', cities: [{ id: 'buldhana', name: 'Buldhana', type: 'Municipal Council', lat: 20.5300, lng: 76.1800, boundary: { minLat: 20.46, maxLat: 20.6, minLng: 76.11, maxLng: 76.25 }, municipalCorporation: 'Buldhana Municipal Council', helplinePhone: '07262-242001', officialPortalUrl: 'https://buldhana.nic.in' }] },
      { id: 'mh-chandrapur', name: 'Chandrapur', headquarters: 'Chandrapur', cities: [{ id: 'chandrapur', name: 'Chandrapur', type: 'Municipal Corporation', lat: 19.9500, lng: 79.3000, boundary: { minLat: 19.86, maxLat: 20.03, minLng: 79.22, maxLng: 79.38 }, municipalCorporation: 'Chandrapur City Municipal Corporation', helplinePhone: '07172-252001', officialPortalUrl: 'https://chandrapur.gov.in' }] },
      { id: 'mh-dhule', name: 'Dhule', headquarters: 'Dhule', cities: [{ id: 'dhule', name: 'Dhule', type: 'Municipal Corporation', lat: 20.9000, lng: 74.7800, boundary: { minLat: 20.82, maxLat: 20.98, minLng: 74.7, maxLng: 74.86 }, municipalCorporation: 'Dhule Municipal Corporation', helplinePhone: '02562-232001', officialPortalUrl: 'https://dhule.gov.in' }] },
      { id: 'mh-gadchiroli', name: 'Gadchiroli', headquarters: 'Gadchiroli', cities: [{ id: 'gadchiroli', name: 'Gadchiroli', type: 'Municipal Council', lat: 20.1800, lng: 80.0000, boundary: { minLat: 20.11, maxLat: 20.25, minLng: 79.93, maxLng: 80.07 }, municipalCorporation: 'Gadchiroli Municipal Council', helplinePhone: '07132-222001', officialPortalUrl: 'https://gadchiroli.gov.in' }] },
      { id: 'mh-gondia', name: 'Gondia', headquarters: 'Gondia', alternateNames: 'Gondiya', cities: [{ id: 'gondia', name: 'Gondia', type: 'Municipal Council', lat: 21.4600, lng: 80.2000, boundary: { minLat: 21.39, maxLat: 21.53, minLng: 80.13, maxLng: 80.27 }, municipalCorporation: 'Gondia Municipal Council', helplinePhone: '07182-236001', officialPortalUrl: 'https://gondia.gov.in' }] },
      { id: 'mh-hingoli', name: 'Hingoli', headquarters: 'Hingoli', cities: [{ id: 'hingoli', name: 'Hingoli', type: 'Municipal Council', lat: 19.7200, lng: 77.1500, boundary: { minLat: 19.65, maxLat: 19.79, minLng: 77.08, maxLng: 77.22 }, municipalCorporation: 'Hingoli Municipal Council', helplinePhone: '02456-222001', officialPortalUrl: 'https://hingoli.nic.in' }] },
      { id: 'mh-jalgaon', name: 'Jalgaon', headquarters: 'Jalgaon', alternateNames: 'Banana City', cities: [{ id: 'jalgaon', name: 'Jalgaon', type: 'Municipal Corporation', lat: 21.0000, lng: 75.5600, boundary: { minLat: 20.92, maxLat: 21.08, minLng: 75.48, maxLng: 75.64 }, municipalCorporation: 'Jalgaon City Municipal Corporation', helplinePhone: '0257-2222001', officialPortalUrl: 'https://jalgaon.gov.in' }] },
      { id: 'mh-jalna', name: 'Jalna', headquarters: 'Jalna', cities: [{ id: 'jalna', name: 'Jalna', type: 'Municipal Corporation', lat: 19.8400, lng: 75.8800, boundary: { minLat: 19.76, maxLat: 19.92, minLng: 75.8, maxLng: 75.96 }, municipalCorporation: 'Jalna Municipal Corporation', helplinePhone: '02482-232001', officialPortalUrl: 'https://jalna.gov.in' }] },
      { id: 'mh-kolhapur', name: 'Kolhapur', headquarters: 'Kolhapur', cities: [{ id: 'kolhapur', name: 'Kolhapur', type: 'Municipal Corporation', lat: 16.7000, lng: 74.2400, boundary: { minLat: 16.62, maxLat: 16.78, minLng: 74.16, maxLng: 74.32 }, municipalCorporation: 'Kolhapur Municipal Corporation (KMC)', helplinePhone: '0231-2540001', officialPortalUrl: 'https://kolhapurcorporation.gov.in' }] },
      { id: 'mh-latur', name: 'Latur', headquarters: 'Latur', cities: [{ id: 'latur', name: 'Latur', type: 'Municipal Corporation', lat: 18.4000, lng: 76.5800, boundary: { minLat: 18.32, maxLat: 18.48, minLng: 76.5, maxLng: 76.66 }, municipalCorporation: 'Latur Municipal Corporation', helplinePhone: '02382-242001', officialPortalUrl: 'https://latur.gov.in' }] },
      { id: 'mh-mumbai-city', name: 'Mumbai City', headquarters: 'Mumbai', alternateNames: 'South Mumbai, Bombay', cities: [{ id: 'mumbai-city', name: 'Mumbai City', type: 'Municipal Corporation', lat: 18.9388, lng: 72.8354, boundary: { minLat: 18.89, maxLat: 19.04, minLng: 72.78, maxLng: 72.88 }, municipalCorporation: 'Brihanmumbai Municipal Corporation (BMC)', helplinePhone: '1916 / 022-22694725', officialPortalUrl: 'https://portal.mcgm.gov.in' }] },
      {
        id: 'mh-mumbai-suburban',
        name: 'Mumbai Suburban',
        headquarters: 'Bandra',
        alternateNames: 'Mumbai Suburban, Bombay Suburban, Mumbai',
        cities: [
          {
            id: 'mumbai',
            name: 'Mumbai',
            type: 'Municipal Corporation',
            lat: 19.0760,
            lng: 72.8777,
            boundary: { minLat: 18.8920, maxLat: 19.2718, minLng: 72.7758, maxLng: 72.9865 },
            municipalCorporation: 'Brihanmumbai Municipal Corporation (BMC)',
            helplinePhone: '1916 / 022-22694725',
            officialPortalUrl: 'https://portal.mcgm.gov.in',
            populationDesc: '20.4 Million Citizens • 227 Wards • 24 Administrative Wards',
            alternateNames: 'Bombay, Mumbai Suburban, Financial Capital of India',
            localities: [
              { id: 'bandra-west', name: 'Bandra West', pincode: '400050', wards: [{ number: 'H/W-01', name: 'Bandra West Ward', zonalOffice: 'H/West Ward Office' }] },
              { id: 'andheri-east', name: 'Andheri East', pincode: '400069', wards: [{ number: 'K/E-01', name: 'Andheri East Ward', zonalOffice: 'K/East Ward Office' }] },
              { id: 'andheri-west', name: 'Andheri West', pincode: '400058', wards: [{ number: 'K/W-01', name: 'Andheri West Ward', zonalOffice: 'K/West Ward Office' }] },
              { id: 'dadar', name: 'Dadar', pincode: '400028', wards: [{ number: 'G/N-01', name: 'Dadar Central Ward', zonalOffice: 'G/North Ward Office' }] },
              { id: 'borivali', name: 'Borivali West', pincode: '400092', wards: [{ number: 'R/C-01', name: 'Borivali West Ward', zonalOffice: 'R/Central Ward Office' }] }
            ]
          }
        ]
      },
      { id: 'mh-nagpur', name: 'Nagpur', headquarters: 'Nagpur', alternateNames: 'Orange City, Winter Capital of Maharashtra', cities: [{ id: 'nagpur', name: 'Nagpur', type: 'Municipal Corporation', lat: 21.1458, lng: 79.0882, boundary: { minLat: 21.04, maxLat: 21.26, minLng: 78.96, maxLng: 79.22 }, municipalCorporation: 'Nagpur Municipal Corporation (NMC)', helplinePhone: '0712-2567035', officialPortalUrl: 'https://nmcnagpur.gov.in', populationDesc: '2.9 Million Citizens • 156 Wards' }] },
      { id: 'mh-nanded', name: 'Nanded', headquarters: 'Nanded', cities: [{ id: 'nanded', name: 'Nanded', type: 'Municipal Corporation', lat: 19.1500, lng: 77.3200, boundary: { minLat: 19.06, maxLat: 19.24, minLng: 77.24, maxLng: 77.4 }, municipalCorporation: 'Nanded-Waghala City Municipal Corporation', helplinePhone: '02462-234001', officialPortalUrl: 'https://nwcmc.gov.in' }] },
      { id: 'mh-nandurbar', name: 'Nandurbar', headquarters: 'Nandurbar', cities: [{ id: 'nandurbar', name: 'Nandurbar', type: 'Municipal Council', lat: 21.3700, lng: 74.2400, boundary: { minLat: 21.3, maxLat: 21.44, minLng: 74.17, maxLng: 74.31 }, municipalCorporation: 'Nandurbar Municipal Council', helplinePhone: '02564-222001', officialPortalUrl: 'https://nandurbar.gov.in' }] },
      { id: 'mh-nashik', name: 'Nashik', headquarters: 'Nashik', alternateNames: 'Nasik, Wine Capital of India', cities: [{ id: 'nashik', name: 'Nashik', type: 'Municipal Corporation', lat: 19.9975, lng: 73.7898, boundary: { minLat: 19.88, maxLat: 20.1, minLng: 73.68, maxLng: 73.9 }, municipalCorporation: 'Nashik Municipal Corporation (NMC)', helplinePhone: '0253-2575631', officialPortalUrl: 'https://nashikcorporation.gov.in' }] },
      { id: 'mh-dharashiv', name: 'Dharashiv', headquarters: 'Dharashiv', alternateNames: 'Osmanabad', cities: [{ id: 'dharashiv', name: 'Dharashiv', type: 'Municipal Council', lat: 18.1700, lng: 76.0400, boundary: { minLat: 18.1, maxLat: 18.24, minLng: 75.97, maxLng: 76.11 }, municipalCorporation: 'Dharashiv Municipal Council', helplinePhone: '02472-222001', officialPortalUrl: 'https://dharashiv.gov.in' }] },
      { id: 'mh-palghar', name: 'Palghar', headquarters: 'Palghar', cities: [{ id: 'palghar', name: 'Palghar', type: 'Municipal Council', lat: 19.6967, lng: 72.7699, boundary: { minLat: 19.62, maxLat: 19.77, minLng: 72.7, maxLng: 72.84 }, municipalCorporation: 'Palghar Municipal Council', helplinePhone: '02525-252001', officialPortalUrl: 'https://palghar.gov.in' }] },
      { id: 'mh-parbhani', name: 'Parbhani', headquarters: 'Parbhani', cities: [{ id: 'parbhani', name: 'Parbhani', type: 'Municipal Corporation', lat: 19.2700, lng: 76.7800, boundary: { minLat: 19.19, maxLat: 19.35, minLng: 76.7, maxLng: 76.86 }, municipalCorporation: 'Parbhani City Municipal Corporation', helplinePhone: '02452-223001', officialPortalUrl: 'https://parbhani.gov.in' }] },
      {
        id: 'mh-pune',
        name: 'Pune',
        headquarters: 'Pune',
        alternateNames: 'Poona, Oxford of the East',
        cities: [
          {
            id: 'pune',
            name: 'Pune',
            type: 'Municipal Corporation',
            lat: 18.5204,
            lng: 73.8567,
            boundary: { minLat: 18.4, maxLat: 18.64, minLng: 73.72, maxLng: 73.98 },
            municipalCorporation: 'Pune Municipal Corporation (PMC)',
            helplinePhone: '1800-1030-222 / 020-25501000',
            officialPortalUrl: 'https://pmc.gov.in',
            populationDesc: '4.5 Million Citizens • 164 Wards • 15 Ward Offices',
            alternateNames: 'Poona, Cultural Capital of Maharashtra',
            localities: [
              { id: 'kothrud', name: 'Kothrud', pincode: '411038', wards: [{ number: '29', name: 'Kothrud Ward', zonalOffice: 'Kothrud-Bavdhan Ward Office' }] },
              { id: 'shivajinagar', name: 'Shivajinagar', pincode: '411005', wards: [{ number: '14', name: 'Shivajinagar Gaothan', zonalOffice: 'Shivajinagar-Ghole Road' }] },
              { id: 'hadapsar', name: 'Hadapsar', pincode: '411028', wards: [{ number: '22', name: 'Hadapsar Gaon', zonalOffice: 'Hadapsar-Mundhwa Ward' }] },
              { id: 'viman-nagar', name: 'Viman Nagar', pincode: '411014', wards: [{ number: '03', name: 'Viman Nagar Ward', zonalOffice: 'Nagar Road-Vadgaon Sheri' }] }
            ]
          },
          {
            id: 'pimpri-chinchwad',
            name: 'Pimpri-Chinchwad',
            type: 'Municipal Corporation',
            lat: 18.6279,
            lng: 73.8009,
            boundary: { minLat: 18.55, maxLat: 18.72, minLng: 73.72, maxLng: 73.9 },
            municipalCorporation: 'Pimpri Chinchwad Municipal Corporation (PCMC)',
            helplinePhone: '020-67333333',
            officialPortalUrl: 'https://pcmcindia.gov.in'
          }
        ]
      },
      { id: 'mh-raigad', name: 'Raigad', headquarters: 'Alibag', alternateNames: 'Alibaug', cities: [{ id: 'alibag', name: 'Alibag', type: 'Municipal Council', lat: 18.6414, lng: 72.8722, boundary: { minLat: 18.58, maxLat: 18.7, minLng: 72.82, maxLng: 72.93 }, municipalCorporation: 'Alibag Municipal Council', helplinePhone: '02141-222001', officialPortalUrl: 'https://raigad.gov.in' }] },
      { id: 'mh-ratnagiri', name: 'Ratnagiri', headquarters: 'Ratnagiri', cities: [{ id: 'ratnagiri', name: 'Ratnagiri', type: 'Municipal Council', lat: 16.9944, lng: 73.3000, boundary: { minLat: 16.92, maxLat: 17.06, minLng: 73.24, maxLng: 73.36 }, municipalCorporation: 'Ratnagiri Municipal Council', helplinePhone: '02352-222001', officialPortalUrl: 'https://ratnagiri.gov.in' }] },
      { id: 'mh-sangli', name: 'Sangli', headquarters: 'Sangli', cities: [{ id: 'sangli', name: 'Sangli-Miraj-Kupwad', type: 'Municipal Corporation', lat: 16.8524, lng: 74.5815, boundary: { minLat: 16.78, maxLat: 16.93, minLng: 74.5, maxLng: 74.66 }, municipalCorporation: 'Sangli Miraj Kupwad Municipal Corporation', helplinePhone: '0233-2373001', officialPortalUrl: 'https://sangli.gov.in' }] },
      { id: 'mh-satara', name: 'Satara', headquarters: 'Satara', cities: [{ id: 'satara', name: 'Satara', type: 'Municipal Council', lat: 17.6805, lng: 74.0183, boundary: { minLat: 17.62, maxLat: 17.75, minLng: 73.95, maxLng: 74.08 }, municipalCorporation: 'Satara Municipal Council', helplinePhone: '02162-234001', officialPortalUrl: 'https://satara.gov.in' }] },
      { id: 'mh-sindhudurg', name: 'Sindhudurg', headquarters: 'Oros', cities: [{ id: 'sawantwadi', name: 'Sawantwadi', type: 'Municipal Council', lat: 15.9000, lng: 73.8200, boundary: { minLat: 15.84, maxLat: 15.96, minLng: 73.76, maxLng: 73.88 }, municipalCorporation: 'Sawantwadi Municipal Council', helplinePhone: '02363-272001', officialPortalUrl: 'https://sindhudurg.nic.in' }] },
      { id: 'mh-solapur', name: 'Solapur', headquarters: 'Solapur', alternateNames: 'Sholapur', cities: [{ id: 'solapur', name: 'Solapur', type: 'Municipal Corporation', lat: 17.6599, lng: 75.9064, boundary: { minLat: 17.56, maxLat: 17.75, minLng: 75.82, maxLng: 76.0 }, municipalCorporation: 'Solapur Municipal Corporation', helplinePhone: '0217-2740300', officialPortalUrl: 'https://solapurcorporation.gov.in' }] },
      {
        id: 'mh-thane',
        name: 'Thane',
        headquarters: 'Thane',
        cities: [
          {
            id: 'thane',
            name: 'Thane',
            type: 'Municipal Corporation',
            lat: 19.2183,
            lng: 72.9781,
            boundary: { minLat: 19.12, maxLat: 19.32, minLng: 72.88, maxLng: 73.06 },
            municipalCorporation: 'Thane Municipal Corporation (TMC)',
            helplinePhone: '022-25331590',
            officialPortalUrl: 'https://thanecity.gov.in'
          },
          {
            id: 'navi-mumbai',
            name: 'Navi Mumbai',
            type: 'Municipal Corporation',
            lat: 19.0330,
            lng: 73.0297,
            boundary: { minLat: 18.96, maxLat: 19.16, minLng: 72.96, maxLng: 73.12 },
            municipalCorporation: 'Navi Mumbai Municipal Corporation (NMMC)',
            helplinePhone: '022-27567070',
            officialPortalUrl: 'https://nmmc.gov.in'
          },
          {
            id: 'kalyan-dombivli',
            name: 'Kalyan-Dombivli',
            type: 'Municipal Corporation',
            lat: 19.2403,
            lng: 73.1305,
            boundary: { minLat: 19.16, maxLat: 19.32, minLng: 73.05, maxLng: 73.2 },
            municipalCorporation: 'Kalyan Dombivli Municipal Corporation (KDMC)',
            helplinePhone: '0251-2200001',
            officialPortalUrl: 'https://kdmc.gov.in'
          }
        ]
      },
      { id: 'mh-wardha', name: 'Wardha', headquarters: 'Wardha', cities: [{ id: 'wardha', name: 'Wardha', type: 'Municipal Council', lat: 20.7453, lng: 78.6022, boundary: { minLat: 20.67, maxLat: 20.82, minLng: 78.53, maxLng: 78.67 }, municipalCorporation: 'Wardha Municipal Council', helplinePhone: '07152-242001', officialPortalUrl: 'https://wardha.gov.in' }] },
      { id: 'mh-washim', name: 'Washim', headquarters: 'Washim', cities: [{ id: 'washim', name: 'Washim', type: 'Municipal Council', lat: 20.1000, lng: 77.1500, boundary: { minLat: 20.03, maxLat: 20.17, minLng: 77.08, maxLng: 77.22 }, municipalCorporation: 'Washim Municipal Council', helplinePhone: '07252-232001', officialPortalUrl: 'https://washim.gov.in' }] },
      { id: 'mh-yavatmal', name: 'Yavatmal', headquarters: 'Yavatmal', cities: [{ id: 'yavatmal', name: 'Yavatmal', type: 'Municipal Council', lat: 20.4000, lng: 78.1300, boundary: { minLat: 20.32, maxLat: 20.48, minLng: 78.05, maxLng: 78.21 }, municipalCorporation: 'Yavatmal Municipal Council', helplinePhone: '07232-242001', officialPortalUrl: 'https://yavatmal.gov.in' }] }
    ]
  },

  // 4. Madhya Pradesh (55 districts)
  {
    id: 'madhya-pradesh',
    name: 'Madhya Pradesh',
    code: 'MP',
    type: 'State',
    alternateNames: 'MP, Heart of India',
    districts: [
      { id: 'mp-agar-malwa', name: 'Agar Malwa', headquarters: 'Agar', cities: [{ id: 'agar', name: 'Agar', type: 'Municipality', lat: 23.7153, lng: 76.0175, boundary: { minLat: 23.65, maxLat: 23.78, minLng: 75.95, maxLng: 76.09 }, municipalCorporation: 'Agar Municipality', helplinePhone: '07362-258001', officialPortalUrl: 'https://agarmalwa.nic.in' }] },
      { id: 'mp-alirajpur', name: 'Alirajpur', headquarters: 'Alirajpur', cities: [{ id: 'alirajpur', name: 'Alirajpur', type: 'Municipality', lat: 22.3039, lng: 74.3547, boundary: { minLat: 22.24, maxLat: 22.37, minLng: 74.29, maxLng: 74.42 }, municipalCorporation: 'Alirajpur Municipality', helplinePhone: '07394-233001', officialPortalUrl: 'https://alirajpur.nic.in' }] },
      { id: 'mp-anuppur', name: 'Anuppur', headquarters: 'Anuppur', cities: [{ id: 'anuppur', name: 'Anuppur', type: 'Municipality', lat: 23.1000, lng: 81.6833, boundary: { minLat: 23.03, maxLat: 23.17, minLng: 71.61, maxLng: 81.75 }, municipalCorporation: 'Anuppur Municipality', helplinePhone: '07659-222001', officialPortalUrl: 'https://anuppur.nic.in' }] },
      { id: 'mp-ashoknagar', name: 'Ashoknagar', headquarters: 'Ashoknagar', cities: [{ id: 'ashoknagar', name: 'Ashoknagar', type: 'Municipality', lat: 24.5800, lng: 77.7300, boundary: { minLat: 24.51, maxLat: 24.65, minLng: 77.66, maxLng: 77.8 }, municipalCorporation: 'Ashoknagar Municipality', helplinePhone: '07543-222001', officialPortalUrl: 'https://ashoknagar.nic.in' }] },
      { id: 'mp-balaghat', name: 'Balaghat', headquarters: 'Balaghat', cities: [{ id: 'balaghat', name: 'Balaghat', type: 'Municipality', lat: 21.8000, lng: 80.1800, boundary: { minLat: 21.73, maxLat: 21.87, minLng: 80.11, maxLng: 80.25 }, municipalCorporation: 'Balaghat Municipality', helplinePhone: '07632-240001', officialPortalUrl: 'https://balaghat.nic.in' }] },
      { id: 'mp-barwani', name: 'Barwani', headquarters: 'Barwani', cities: [{ id: 'barwani', name: 'Barwani', type: 'Municipality', lat: 22.0300, lng: 74.9000, boundary: { minLat: 21.96, maxLat: 22.1, minLng: 74.83, maxLng: 74.97 }, municipalCorporation: 'Barwani Municipality', helplinePhone: '07290-222001', officialPortalUrl: 'https://barwani.nic.in' }] },
      { id: 'mp-betul', name: 'Betul', headquarters: 'Betul', cities: [{ id: 'betul', name: 'Betul', type: 'Municipality', lat: 21.9000, lng: 77.9000, boundary: { minLat: 21.83, maxLat: 21.97, minLng: 77.83, maxLng: 77.97 }, municipalCorporation: 'Betul Municipality', helplinePhone: '07141-230001', officialPortalUrl: 'https://betul.nic.in' }] },
      { id: 'mp-bhind', name: 'Bhind', headquarters: 'Bhind', cities: [{ id: 'bhind', name: 'Bhind', type: 'Municipality', lat: 26.5600, lng: 78.7800, boundary: { minLat: 26.49, maxLat: 26.63, minLng: 78.71, maxLng: 78.85 }, municipalCorporation: 'Bhind Municipality', helplinePhone: '07534-232001', officialPortalUrl: 'https://bhind.nic.in' }] },
      {
        id: 'mp-bhopal',
        name: 'Bhopal',
        headquarters: 'Bhopal',
        alternateNames: 'City of Lakes',
        cities: [
          {
            id: 'bhopal',
            name: 'Bhopal',
            type: 'Municipal Corporation',
            lat: 23.2599,
            lng: 77.4126,
            boundary: { minLat: 23.16, maxLat: 23.36, minLng: 77.3, maxLng: 77.52 },
            municipalCorporation: 'Bhopal Municipal Corporation (BMC)',
            helplinePhone: '155304 / 0755-2701000',
            officialPortalUrl: 'https://bhopalmunicipal.com',
            populationDesc: '2.4 Million Citizens • 85 Wards • State Capital'
          }
        ]
      },
      { id: 'mp-burhanpur', name: 'Burhanpur', headquarters: 'Burhanpur', cities: [{ id: 'burhanpur', name: 'Burhanpur', type: 'Municipal Corporation', lat: 21.3100, lng: 76.2300, boundary: { minLat: 21.24, maxLat: 21.38, minLng: 76.16, maxLng: 76.3 }, municipalCorporation: 'Burhanpur Municipal Corporation', helplinePhone: '07325-242001', officialPortalUrl: 'https://burhanpur.nic.in' }] },
      { id: 'mp-chhatarpur', name: 'Chhatarpur', headquarters: 'Chhatarpur', cities: [{ id: 'chhatarpur', name: 'Chhatarpur', type: 'Municipality', lat: 24.9167, lng: 79.5833, boundary: { minLat: 24.84, maxLat: 24.99, minLng: 79.51, maxLng: 79.66 }, municipalCorporation: 'Chhatarpur Municipality', helplinePhone: '07682-241001', officialPortalUrl: 'https://chhatarpur.nic.in' }] },
      { id: 'mp-chhindwara', name: 'Chhindwara', headquarters: 'Chhindwara', cities: [{ id: 'chhindwara', name: 'Chhindwara', type: 'Municipal Corporation', lat: 22.0574, lng: 78.9382, boundary: { minLat: 21.98, maxLat: 22.13, minLng: 78.86, maxLng: 79.01 }, municipalCorporation: 'Chhindwara Municipal Corporation', helplinePhone: '07162-242001', officialPortalUrl: 'https://chhindwara.nic.in' }] },
      { id: 'mp-damoh', name: 'Damoh', headquarters: 'Damoh', cities: [{ id: 'damoh', name: 'Damoh', type: 'Municipality', lat: 23.8300, lng: 79.4400, boundary: { minLat: 23.76, maxLat: 23.9, minLng: 79.37, maxLng: 79.51 }, municipalCorporation: 'Damoh Municipality', helplinePhone: '07812-222001', officialPortalUrl: 'https://damoh.nic.in' }] },
      { id: 'mp-datia', name: 'Datia', headquarters: 'Datia', cities: [{ id: 'datia', name: 'Datia', type: 'Municipality', lat: 25.6700, lng: 78.4600, boundary: { minLat: 25.6, maxLat: 25.74, minLng: 78.39, maxLng: 78.53 }, municipalCorporation: 'Datia Municipality', helplinePhone: '07522-234001', officialPortalUrl: 'https://datia.nic.in' }] },
      { id: 'mp-dewas', name: 'Dewas', headquarters: 'Dewas', cities: [{ id: 'dewas', name: 'Dewas', type: 'Municipal Corporation', lat: 22.9600, lng: 76.0600, boundary: { minLat: 22.88, maxLat: 23.04, minLng: 75.98, maxLng: 76.14 }, municipalCorporation: 'Dewas Municipal Corporation', helplinePhone: '07272-252001', officialPortalUrl: 'https://dewas.nic.in' }] },
      { id: 'mp-dhar', name: 'Dhar', headquarters: 'Dhar', cities: [{ id: 'dhar', name: 'Dhar', type: 'Municipality', lat: 22.6000, lng: 75.3000, boundary: { minLat: 22.53, maxLat: 22.67, minLng: 75.23, maxLng: 75.37 }, municipalCorporation: 'Dhar Municipality', helplinePhone: '07292-232001', officialPortalUrl: 'https://dhar.nic.in' }] },
      { id: 'mp-dindori', name: 'Dindori', headquarters: 'Dindori', cities: [{ id: 'dindori', name: 'Dindori', type: 'Nagar Panchayat', lat: 22.9500, lng: 81.0800, boundary: { minLat: 22.88, maxLat: 23.02, minLng: 81.01, maxLng: 81.15 }, municipalCorporation: 'Dindori Nagar Panchayat', helplinePhone: '07644-234001', officialPortalUrl: 'https://dindori.nic.in' }] },
      { id: 'mp-guna', name: 'Guna', headquarters: 'Guna', cities: [{ id: 'guna', name: 'Guna', type: 'Municipality', lat: 24.6500, lng: 77.3200, boundary: { minLat: 24.58, maxLat: 24.72, minLng: 77.25, maxLng: 77.39 }, municipalCorporation: 'Guna Municipality', helplinePhone: '07542-252001', officialPortalUrl: 'https://guna.nic.in' }] },
      { id: 'mp-gwalior', name: 'Gwalior', headquarters: 'Gwalior', cities: [{ id: 'gwalior', name: 'Gwalior', type: 'Municipal Corporation', lat: 26.2183, lng: 78.1828, boundary: { minLat: 26.1, maxLat: 26.32, minLng: 78.08, maxLng: 78.28 }, municipalCorporation: 'Gwalior Municipal Corporation', helplinePhone: '0751-2438001', officialPortalUrl: 'https://gwaliormunicipalcorporation.org', populationDesc: '1.6 Million Citizens • 66 Wards' }] },
      { id: 'mp-harda', name: 'Harda', headquarters: 'Harda', cities: [{ id: 'harda', name: 'Harda', type: 'Municipality', lat: 22.3400, lng: 77.1000, boundary: { minLat: 22.27, maxLat: 22.41, minLng: 77.03, maxLng: 77.17 }, municipalCorporation: 'Harda Municipality', helplinePhone: '07577-222001', officialPortalUrl: 'https://harda.nic.in' }] },
      { id: 'mp-narmadapuram', name: 'Narmadapuram', headquarters: 'Narmadapuram', alternateNames: 'Hoshangabad', cities: [{ id: 'narmadapuram', name: 'Narmadapuram', type: 'Municipality', lat: 22.7500, lng: 77.7200, boundary: { minLat: 22.68, maxLat: 22.82, minLng: 77.65, maxLng: 77.79 }, municipalCorporation: 'Narmadapuram Municipality', helplinePhone: '07574-252001', officialPortalUrl: 'https://narmadapuram.nic.in' }] },
      {
        id: 'mp-indore',
        name: 'Indore',
        headquarters: 'Indore',
        alternateNames: 'Cleanest City of India',
        cities: [
          {
            id: 'indore',
            name: 'Indore',
            type: 'Municipal Corporation',
            lat: 22.7196,
            lng: 75.8577,
            boundary: { minLat: 22.62, maxLat: 22.82, minLng: 75.75, maxLng: 75.96 },
            municipalCorporation: 'Indore Municipal Corporation (IMC)',
            helplinePhone: '0731-2535555',
            officialPortalUrl: 'https://imcindore.mp.gov.in',
            populationDesc: '3.3 Million Citizens • 85 Wards • 19 Zones • 7-Time Swachh Survekshan National Winner'
          }
        ]
      },
      { id: 'mp-jabalpur', name: 'Jabalpur', headquarters: 'Jabalpur', alternateNames: 'Sanskardhani', cities: [{ id: 'jabalpur', name: 'Jabalpur', type: 'Municipal Corporation', lat: 23.1815, lng: 79.9864, boundary: { minLat: 23.08, maxLat: 23.28, minLng: 79.88, maxLng: 80.08 }, municipalCorporation: 'Jabalpur Municipal Corporation (JMC)', helplinePhone: '0761-2611001', officialPortalUrl: 'https://jmcjabalpur.in', populationDesc: '1.5 Million Citizens • 79 Wards' }] },
      { id: 'mp-jhabua', name: 'Jhabua', headquarters: 'Jhabua', cities: [{ id: 'jhabua', name: 'Jhabua', type: 'Municipality', lat: 22.7700, lng: 74.6000, boundary: { minLat: 22.7, maxLat: 22.84, minLng: 74.53, maxLng: 74.67 }, municipalCorporation: 'Jhabua Municipality', helplinePhone: '07392-243001', officialPortalUrl: 'https://jhabua.nic.in' }] },
      { id: 'mp-katni', name: 'Katni', headquarters: 'Katni', alternateNames: 'Murwara', cities: [{ id: 'katni', name: 'Katni', type: 'Municipal Corporation', lat: 23.8300, lng: 80.4000, boundary: { minLat: 23.75, maxLat: 23.91, minLng: 80.32, maxLng: 80.48 }, municipalCorporation: 'Katni Municipal Corporation', helplinePhone: '07622-220001', officialPortalUrl: 'https://katni.nic.in' }] },
      { id: 'mp-khandwa', name: 'Khandwa', headquarters: 'Khandwa', alternateNames: 'East Nimar', cities: [{ id: 'khandwa', name: 'Khandwa', type: 'Municipal Corporation', lat: 21.8300, lng: 76.3500, boundary: { minLat: 21.75, maxLat: 21.91, minLng: 76.27, maxLng: 76.43 }, municipalCorporation: 'Khandwa Municipal Corporation', helplinePhone: '07332-224001', officialPortalUrl: 'https://khandwa.nic.in' }] },
      { id: 'mp-khargone', name: 'Khargone', headquarters: 'Khargone', alternateNames: 'West Nimar', cities: [{ id: 'khargone', name: 'Khargone', type: 'Municipality', lat: 21.8200, lng: 75.6100, boundary: { minLat: 21.75, maxLat: 21.89, minLng: 75.54, maxLng: 75.68 }, municipalCorporation: 'Khargone Municipality', helplinePhone: '07282-232001', officialPortalUrl: 'https://khargone.nic.in' }] },
      { id: 'mp-maihar', name: 'Maihar', headquarters: 'Maihar', cities: [{ id: 'maihar', name: 'Maihar', type: 'Municipality', lat: 24.2700, lng: 80.7600, boundary: { minLat: 24.2, maxLat: 24.34, minLng: 80.69, maxLng: 80.83 }, municipalCorporation: 'Maihar Municipality', helplinePhone: '07674-232001', officialPortalUrl: 'https://maihar.nic.in' }] },
      { id: 'mp-mandla', name: 'Mandla', headquarters: 'Mandla', cities: [{ id: 'mandla', name: 'Mandla', type: 'Municipality', lat: 22.6000, lng: 80.3800, boundary: { minLat: 22.53, maxLat: 22.67, minLng: 80.31, maxLng: 80.45 }, municipalCorporation: 'Mandla Municipality', helplinePhone: '07642-251001', officialPortalUrl: 'https://mandla.nic.in' }] },
      { id: 'mp-mandsaur', name: 'Mandsaur', headquarters: 'Mandsaur', cities: [{ id: 'mandsaur', name: 'Mandsaur', type: 'Municipality', lat: 24.0700, lng: 75.0700, boundary: { minLat: 24.0, maxLat: 24.14, minLng: 75.0, maxLng: 75.14 }, municipalCorporation: 'Mandsaur Municipality', helplinePhone: '07422-255001', officialPortalUrl: 'https://mandsaur.nic.in' }] },
      { id: 'mp-mauganj', name: 'Mauganj', headquarters: 'Mauganj', cities: [{ id: 'mauganj', name: 'Mauganj', type: 'Nagar Panchayat', lat: 24.6800, lng: 81.8700, boundary: { minLat: 24.61, maxLat: 24.75, minLng: 81.8, maxLng: 81.94 }, municipalCorporation: 'Mauganj Nagar Panchayat', helplinePhone: '07663-222001', officialPortalUrl: 'https://mauganj.nic.in' }] },
      { id: 'mp-morena', name: 'Morena', headquarters: 'Morena', cities: [{ id: 'morena', name: 'Morena', type: 'Municipal Corporation', lat: 26.5000, lng: 78.0000, boundary: { minLat: 26.42, maxLat: 26.58, minLng: 77.92, maxLng: 78.08 }, municipalCorporation: 'Morena Municipal Corporation', helplinePhone: '07532-234001', officialPortalUrl: 'https://morena.nic.in' }] },
      { id: 'mp-narsinghpur', name: 'Narsinghpur', headquarters: 'Narsinghpur', cities: [{ id: 'narsinghpur', name: 'Narsinghpur', type: 'Municipality', lat: 22.9500, lng: 79.2000, boundary: { minLat: 22.88, maxLat: 23.02, minLng: 79.13, maxLng: 79.27 }, municipalCorporation: 'Narsinghpur Municipality', helplinePhone: '07792-230001', officialPortalUrl: 'https://narsinghpur.nic.in' }] },
      { id: 'mp-neemuch', name: 'Neemuch', headquarters: 'Neemuch', cities: [{ id: 'neemuch', name: 'Neemuch', type: 'Municipality', lat: 24.4700, lng: 74.8700, boundary: { minLat: 24.4, maxLat: 24.54, minLng: 74.8, maxLng: 74.94 }, municipalCorporation: 'Neemuch Municipality', helplinePhone: '07423-222001', officialPortalUrl: 'https://neemuch.nic.in' }] },
      { id: 'mp-niwari', name: 'Niwari', headquarters: 'Niwari', alternateNames: 'Orchha', cities: [{ id: 'niwari', name: 'Niwari', type: 'Nagar Panchayat', lat: 25.4300, lng: 78.6000, boundary: { minLat: 25.36, maxLat: 25.5, minLng: 78.53, maxLng: 78.67 }, municipalCorporation: 'Niwari Nagar Panchayat', helplinePhone: '07680-222001', officialPortalUrl: 'https://niwari.nic.in' }] },
      { id: 'mp-pandhurna', name: 'Pandhurna', headquarters: 'Pandhurna', cities: [{ id: 'pandhurna', name: 'Pandhurna', type: 'Municipality', lat: 21.6000, lng: 78.5300, boundary: { minLat: 21.53, maxLat: 21.67, minLng: 78.46, maxLng: 78.6 }, municipalCorporation: 'Pandhurna Municipality', helplinePhone: '07164-220001', officialPortalUrl: 'https://mp.gov.in' }] },
      { id: 'mp-panna', name: 'Panna', headquarters: 'Panna', alternateNames: 'Diamond City', cities: [{ id: 'panna', name: 'Panna', type: 'Municipality', lat: 24.7200, lng: 80.2000, boundary: { minLat: 24.65, maxLat: 24.79, minLng: 80.13, maxLng: 80.27 }, municipalCorporation: 'Panna Municipality', helplinePhone: '07732-252001', officialPortalUrl: 'https://panna.nic.in' }] },
      { id: 'mp-raisen', name: 'Raisen', headquarters: 'Raisen', cities: [{ id: 'raisen', name: 'Raisen', type: 'Municipality', lat: 23.3300, lng: 77.7800, boundary: { minLat: 23.26, maxLat: 23.4, minLng: 77.71, maxLng: 77.85 }, municipalCorporation: 'Raisen Municipality', helplinePhone: '07482-222001', officialPortalUrl: 'https://raisen.nic.in' }] },
      { id: 'mp-rajgarh', name: 'Rajgarh', headquarters: 'Rajgarh', cities: [{ id: 'rajgarh', name: 'Rajgarh', type: 'Municipality', lat: 24.0100, lng: 76.7300, boundary: { minLat: 23.94, maxLat: 24.08, minLng: 76.66, maxLng: 76.8 }, municipalCorporation: 'Rajgarh Municipality', helplinePhone: '07372-255001', officialPortalUrl: 'https://rajgarh.nic.in' }] },
      { id: 'mp-ratlam', name: 'Ratlam', headquarters: 'Ratlam', cities: [{ id: 'ratlam', name: 'Ratlam', type: 'Municipal Corporation', lat: 23.3300, lng: 75.0400, boundary: { minLat: 23.25, maxLat: 23.41, minLng: 74.96, maxLng: 75.12 }, municipalCorporation: 'Ratlam Municipal Corporation', helplinePhone: '07412-270001', officialPortalUrl: 'https://ratlam.nic.in' }] },
      { id: 'mp-rewa', name: 'Rewa', headquarters: 'Rewa', cities: [{ id: 'rewa', name: 'Rewa', type: 'Municipal Corporation', lat: 24.5300, lng: 81.3000, boundary: { minLat: 24.45, maxLat: 24.61, minLng: 81.22, maxLng: 81.38 }, municipalCorporation: 'Rewa Municipal Corporation', helplinePhone: '07662-252001', officialPortalUrl: 'https://rewa.nic.in' }] },
      { id: 'mp-sagar', name: 'Sagar', headquarters: 'Sagar', alternateNames: 'Saugor', cities: [{ id: 'sagar', name: 'Sagar', type: 'Municipal Corporation', lat: 23.8300, lng: 78.7400, boundary: { minLat: 23.75, maxLat: 23.91, minLng: 78.66, maxLng: 78.82 }, municipalCorporation: 'Sagar Municipal Corporation', helplinePhone: '07582-222001', officialPortalUrl: 'https://sagar.nic.in' }] },
      { id: 'mp-satna', name: 'Satna', headquarters: 'Satna', cities: [{ id: 'satna', name: 'Satna', type: 'Municipal Corporation', lat: 24.5800, lng: 80.8300, boundary: { minLat: 24.5, maxLat: 24.66, minLng: 80.75, maxLng: 80.91 }, municipalCorporation: 'Satna Municipal Corporation', helplinePhone: '07672-225001', officialPortalUrl: 'https://satna.nic.in' }] },
      { id: 'mp-sehore', name: 'Sehore', headquarters: 'Sehore', cities: [{ id: 'sehore', name: 'Sehore', type: 'Municipality', lat: 23.2000, lng: 77.0800, boundary: { minLat: 23.13, maxLat: 23.27, minLng: 77.01, maxLng: 77.15 }, municipalCorporation: 'Sehore Municipality', helplinePhone: '07562-224001', officialPortalUrl: 'https://sehore.nic.in' }] },
      { id: 'mp-seoni', name: 'Seoni', headquarters: 'Seoni', cities: [{ id: 'seoni', name: 'Seoni', type: 'Municipality', lat: 22.0800, lng: 79.5700, boundary: { minLat: 22.01, maxLat: 22.15, minLng: 79.5, maxLng: 79.64 }, municipalCorporation: 'Seoni Municipality', helplinePhone: '07692-220001', officialPortalUrl: 'https://seoni.nic.in' }] },
      { id: 'mp-shahdol', name: 'Shahdol', headquarters: 'Shahdol', cities: [{ id: 'shahdol', name: 'Shahdol', type: 'Municipality', lat: 23.2800, lng: 81.3500, boundary: { minLat: 23.21, maxLat: 23.35, minLng: 81.28, maxLng: 81.42 }, municipalCorporation: 'Shahdol Municipality', helplinePhone: '07652-240001', officialPortalUrl: 'https://shahdol.nic.in' }] },
      { id: 'mp-shajapur', name: 'Shajapur', headquarters: 'Shajapur', cities: [{ id: 'shajapur', name: 'Shajapur', type: 'Municipality', lat: 23.4300, lng: 76.2800, boundary: { minLat: 23.36, maxLat: 23.5, minLng: 76.21, maxLng: 76.35 }, municipalCorporation: 'Shajapur Municipality', helplinePhone: '07364-222001', officialPortalUrl: 'https://shajapur.nic.in' }] },
      { id: 'mp-sheopur', name: 'Sheopur', headquarters: 'Sheopur', cities: [{ id: 'sheopur', name: 'Sheopur', type: 'Municipality', lat: 25.6700, lng: 76.7000, boundary: { minLat: 25.6, maxLat: 25.74, minLng: 76.63, maxLng: 76.77 }, municipalCorporation: 'Sheopur Municipality', helplinePhone: '07530-222001', officialPortalUrl: 'https://sheopur.nic.in' }] },
      { id: 'mp-shivpuri', name: 'Shivpuri', headquarters: 'Shivpuri', cities: [{ id: 'shivpuri', name: 'Shivpuri', type: 'Municipality', lat: 25.4300, lng: 77.6500, boundary: { minLat: 25.36, maxLat: 25.5, minLng: 77.58, maxLng: 77.72 }, municipalCorporation: 'Shivpuri Municipality', helplinePhone: '07492-233001', officialPortalUrl: 'https://shivpuri.nic.in' }] },
      { id: 'mp-sidhi', name: 'Sidhi', headquarters: 'Sidhi', cities: [{ id: 'sidhi', name: 'Sidhi', type: 'Municipality', lat: 24.4200, lng: 81.8800, boundary: { minLat: 24.35, maxLat: 24.49, minLng: 81.81, maxLng: 81.95 }, municipalCorporation: 'Sidhi Municipality', helplinePhone: '07822-252001', officialPortalUrl: 'https://sidhi.nic.in' }] },
      { id: 'mp-singrauli', name: 'Singrauli', headquarters: 'Waidhan', alternateNames: 'Energy Capital of India', cities: [{ id: 'singrauli', name: 'Singrauli', type: 'Municipal Corporation', lat: 24.0800, lng: 82.6300, boundary: { minLat: 24.0, maxLat: 24.16, minLng: 82.55, maxLng: 82.71 }, municipalCorporation: 'Municipal Corporation Singrauli', helplinePhone: '07805-233001', officialPortalUrl: 'https://singrauli.nic.in' }] },
      { id: 'mp-tikamgarh', name: 'Tikamgarh', headquarters: 'Tikamgarh', cities: [{ id: 'tikamgarh', name: 'Tikamgarh', type: 'Municipality', lat: 24.7500, lng: 78.8300, boundary: { minLat: 24.68, maxLat: 24.82, minLng: 78.76, maxLng: 78.9 }, municipalCorporation: 'Tikamgarh Municipality', helplinePhone: '07683-242001', officialPortalUrl: 'https://tikamgarh.nic.in' }] },
      { id: 'mp-ujjain', name: 'Ujjain', headquarters: 'Ujjain', alternateNames: 'Mahakal Nagari, Avantika', cities: [{ id: 'ujjain', name: 'Ujjain', type: 'Municipal Corporation', lat: 23.1765, lng: 75.7885, boundary: { minLat: 23.08, maxLat: 23.26, minLng: 75.7, maxLng: 75.88 }, municipalCorporation: 'Ujjain Municipal Corporation', helplinePhone: '0734-2535244', officialPortalUrl: 'https://ujjain.nic.in', populationDesc: '1.2 Million Citizens • 54 Wards' }] },
      { id: 'mp-umaria', name: 'Umaria', headquarters: 'Umaria', cities: [{ id: 'umaria', name: 'Umaria', type: 'Municipality', lat: 23.5300, lng: 80.8300, boundary: { minLat: 23.46, maxLat: 23.6, minLng: 80.76, maxLng: 80.9 }, municipalCorporation: 'Umaria Municipality', helplinePhone: '07653-222001', officialPortalUrl: 'https://umaria.nic.in' }] },
      { id: 'mp-vidisha', name: 'Vidisha', headquarters: 'Vidisha', alternateNames: 'Besnagar', cities: [{ id: 'vidisha', name: 'Vidisha', type: 'Municipality', lat: 23.5300, lng: 77.8200, boundary: { minLat: 23.46, maxLat: 23.6, minLng: 77.75, maxLng: 77.89 }, municipalCorporation: 'Vidisha Municipality', helplinePhone: '07592-232001', officialPortalUrl: 'https://vidisha.nic.in' }] }
    ]
  },

  // 5. Chhattisgarh (33 districts)
  {
    id: 'chhattisgarh',
    name: 'Chhattisgarh',
    code: 'CG',
    type: 'State',
    alternateNames: 'CG, Chhattisgarh State',
    districts: [
      { id: 'cg-balod', name: 'Balod', headquarters: 'Balod', cities: [{ id: 'balod', name: 'Balod', type: 'Municipality', lat: 20.7300, lng: 81.2000, boundary: { minLat: 20.66, maxLat: 20.8, minLng: 81.13, maxLng: 81.27 }, municipalCorporation: 'Balod Municipality', helplinePhone: '07749-222001', officialPortalUrl: 'https://balod.gov.in' }] },
      { id: 'cg-baloda-bazar', name: 'Baloda Bazar', headquarters: 'Baloda Bazar', cities: [{ id: 'baloda-bazar', name: 'Baloda Bazar', type: 'Municipality', lat: 21.6700, lng: 82.1700, boundary: { minLat: 21.6, maxLat: 21.74, minLng: 82.1, maxLng: 82.24 }, municipalCorporation: 'Baloda Bazar Municipality', helplinePhone: '07727-222001', officialPortalUrl: 'https://balodabazar.gov.in' }] },
      { id: 'cg-balrampur', name: 'Balrampur', headquarters: 'Balrampur', cities: [{ id: 'balrampur-cg', name: 'Balrampur', type: 'Nagar Panchayat', lat: 23.6100, lng: 83.6000, boundary: { minLat: 23.54, maxLat: 23.68, minLng: 83.53, maxLng: 83.67 }, municipalCorporation: 'Balrampur Nagar Panchayat', helplinePhone: '07831-273001', officialPortalUrl: 'https://balrampur.gov.in' }] },
      { id: 'cg-bastar', name: 'Bastar', headquarters: 'Jagdalpur', alternateNames: 'Jagdalpur', cities: [{ id: 'jagdalpur', name: 'Jagdalpur', type: 'Municipal Corporation', lat: 19.0800, lng: 82.0200, boundary: { minLat: 19.0, maxLat: 19.16, minLng: 81.94, maxLng: 82.1 }, municipalCorporation: 'Jagdalpur Municipal Corporation', helplinePhone: '07782-222001', officialPortalUrl: 'https://bastar.gov.in' }] },
      { id: 'cg-bemetara', name: 'Bemetara', headquarters: 'Bemetara', cities: [{ id: 'bemetara', name: 'Bemetara', type: 'Municipality', lat: 21.7000, lng: 81.5500, boundary: { minLat: 21.63, maxLat: 21.77, minLng: 81.48, maxLng: 81.62 }, municipalCorporation: 'Bemetara Municipality', helplinePhone: '07824-222001', officialPortalUrl: 'https://bemetara.gov.in' }] },
      { id: 'cg-bijapur', name: 'Bijapur', headquarters: 'Bijapur', cities: [{ id: 'bijapur-cg', name: 'Bijapur', type: 'Nagar Panchayat', lat: 18.8000, lng: 80.8200, boundary: { minLat: 18.73, maxLat: 18.87, minLng: 80.75, maxLng: 80.89 }, municipalCorporation: 'Bijapur Nagar Panchayat', helplinePhone: '07853-220001', officialPortalUrl: 'https://bijapur.gov.in' }] },
      { id: 'cg-bilaspur', name: 'Bilaspur', headquarters: 'Bilaspur', cities: [{ id: 'bilaspur-cg', name: 'Bilaspur', type: 'Municipal Corporation', lat: 22.0900, lng: 82.1500, boundary: { minLat: 22.0, maxLat: 22.18, minLng: 82.06, maxLng: 82.24 }, municipalCorporation: 'Bilaspur Municipal Corporation', helplinePhone: '07752-223001', officialPortalUrl: 'https://bilaspur.gov.in' }] },
      { id: 'cg-dantewada', name: 'Dantewada', headquarters: 'Dantewada', alternateNames: 'Dakshin Bastar', cities: [{ id: 'dantewada', name: 'Dantewada', type: 'Municipality', lat: 18.9000, lng: 81.3500, boundary: { minLat: 18.83, maxLat: 18.97, minLng: 81.28, maxLng: 81.42 }, municipalCorporation: 'Dantewada Municipality', helplinePhone: '07856-252001', officialPortalUrl: 'https://dantewada.nic.in' }] },
      { id: 'cg-dhamtari', name: 'Dhamtari', headquarters: 'Dhamtari', cities: [{ id: 'dhamtari', name: 'Dhamtari', type: 'Municipal Corporation', lat: 20.7100, lng: 81.5500, boundary: { minLat: 20.63, maxLat: 20.79, minLng: 81.47, maxLng: 81.63 }, municipalCorporation: 'Dhamtari Municipal Corporation', helplinePhone: '07722-232001', officialPortalUrl: 'https://dhamtari.gov.in' }] },
      { id: 'cg-durg', name: 'Durg', headquarters: 'Durg', alternateNames: 'Bhilai, Durg-Bhilai', cities: [{ id: 'bhilai-durg', name: 'Bhilai-Durg', type: 'Municipal Corporation', lat: 21.1900, lng: 81.2800, boundary: { minLat: 21.1, maxLat: 21.28, minLng: 81.2, maxLng: 81.38 }, municipalCorporation: 'Bhilai Municipal Corporation (BMC)', helplinePhone: '0788-2295001', officialPortalUrl: 'https://durg.gov.in' }] },
      { id: 'cg-gariaband', name: 'Gariaband', headquarters: 'Gariaband', cities: [{ id: 'gariaband', name: 'Gariaband', type: 'Municipality', lat: 20.9700, lng: 82.0700, boundary: { minLat: 20.9, maxLat: 21.04, minLng: 82.0, maxLng: 82.14 }, municipalCorporation: 'Gariaband Municipality', helplinePhone: '07706-241001', officialPortalUrl: 'https://gariaband.gov.in' }] },
      { id: 'cg-gaurela-pendra-marwahi', name: 'Gaurela-Pendra-Marwahi', headquarters: 'Gaurella', cities: [{ id: 'gaurella', name: 'Gaurella', type: 'Nagar Panchayat', lat: 22.7500, lng: 81.9200, boundary: { minLat: 22.68, maxLat: 22.82, minLng: 81.85, maxLng: 81.99 }, municipalCorporation: 'Gaurella Nagar Panchayat', helplinePhone: '07751-220001', officialPortalUrl: 'https://gpm.cg.gov.in' }] },
      { id: 'cg-janjgir-champa', name: 'Janjgir-Champa', headquarters: 'Janjgir', cities: [{ id: 'janjgir', name: 'Janjgir', type: 'Municipality', lat: 22.0100, lng: 82.5700, boundary: { minLat: 21.94, maxLat: 22.08, minLng: 82.5, maxLng: 82.64 }, municipalCorporation: 'Janjgir-Naila Municipality', helplinePhone: '07817-222001', officialPortalUrl: 'https://janjgir-champa.gov.in' }] },
      { id: 'cg-jashpur', name: 'Jashpur', headquarters: 'Jashpur Nagar', cities: [{ id: 'jashpur', name: 'Jashpur Nagar', type: 'Municipality', lat: 22.8800, lng: 84.1500, boundary: { minLat: 22.81, maxLat: 22.95, minLng: 84.08, maxLng: 84.22 }, municipalCorporation: 'Jashpur Municipality', helplinePhone: '07769-223001', officialPortalUrl: 'https://jashpur.nic.in' }] },
      { id: 'cg-kabirdham', name: 'Kabirdham', headquarters: 'Kawardha', alternateNames: 'Kawardha', cities: [{ id: 'kawardha', name: 'Kawardha', type: 'Municipality', lat: 22.0200, lng: 81.2500, boundary: { minLat: 21.95, maxLat: 22.09, minLng: 81.18, maxLng: 81.32 }, municipalCorporation: 'Kawardha Municipality', helplinePhone: '07741-232001', officialPortalUrl: 'https://kawardha.gov.in' }] },
      { id: 'cg-kanker', name: 'Kanker', headquarters: 'Kanker', alternateNames: 'Uttar Bastar', cities: [{ id: 'kanker', name: 'Kanker', type: 'Municipality', lat: 20.2700, lng: 81.4900, boundary: { minLat: 20.2, maxLat: 20.34, minLng: 81.42, maxLng: 81.56 }, municipalCorporation: 'Kanker Municipality', helplinePhone: '07868-222001', officialPortalUrl: 'https://kanker.gov.in' }] },
      { id: 'cg-khairagarh-chhuikhadan-gandai', name: 'Khairagarh-Chhuikhadan-Gandai', headquarters: 'Khairagarh', cities: [{ id: 'khairagarh', name: 'Khairagarh', type: 'Municipality', lat: 21.4200, lng: 80.9800, boundary: { minLat: 21.35, maxLat: 21.49, minLng: 80.91, maxLng: 81.05 }, municipalCorporation: 'Khairagarh Municipality', helplinePhone: '07820-234001', officialPortalUrl: 'https://kcg.cg.gov.in' }] },
      { id: 'cg-kondagaon', name: 'Kondagaon', headquarters: 'Kondagaon', cities: [{ id: 'kondagaon', name: 'Kondagaon', type: 'Municipality', lat: 19.6000, lng: 81.6700, boundary: { minLat: 19.53, maxLat: 19.67, minLng: 81.6, maxLng: 81.74 }, municipalCorporation: 'Kondagaon Municipality', helplinePhone: '07786-242001', officialPortalUrl: 'https://kondagaon.gov.in' }] },
      { id: 'cg-korba', name: 'Korba', headquarters: 'Korba', cities: [{ id: 'korba', name: 'Korba', type: 'Municipal Corporation', lat: 22.3500, lng: 82.6800, boundary: { minLat: 22.26, maxLat: 22.44, minLng: 82.58, maxLng: 82.78 }, municipalCorporation: 'Korba Municipal Corporation', helplinePhone: '07759-245001', officialPortalUrl: 'https://korba.gov.in' }] },
      { id: 'cg-koriya', name: 'Koriya', headquarters: 'Baikunthpur', cities: [{ id: 'baikunthpur', name: 'Baikunthpur', type: 'Municipality', lat: 23.2500, lng: 82.5500, boundary: { minLat: 23.18, maxLat: 23.32, minLng: 82.48, maxLng: 82.62 }, municipalCorporation: 'Baikunthpur Municipality', helplinePhone: '07774-222001', officialPortalUrl: 'https://korea.gov.in' }] },
      { id: 'cg-mahasamund', name: 'Mahasamund', headquarters: 'Mahasamund', cities: [{ id: 'mahasamund', name: 'Mahasamund', type: 'Municipality', lat: 21.1100, lng: 82.1000, boundary: { minLat: 21.04, maxLat: 21.18, minLng: 82.03, maxLng: 82.17 }, municipalCorporation: 'Mahasamund Municipality', helplinePhone: '07723-222001', officialPortalUrl: 'https://mahasamund.gov.in' }] },
      { id: 'cg-manendragarh-chirmiri-bharatpur', name: 'Manendragarh-Chirmiri-Bharatpur', headquarters: 'Manendragarh', cities: [{ id: 'chirmiri', name: 'Chirmiri', type: 'Municipal Corporation', lat: 23.1800, lng: 82.3500, boundary: { minLat: 23.1, maxLat: 23.26, minLng: 82.26, maxLng: 82.44 }, municipalCorporation: 'Chirmiri Municipal Corporation', helplinePhone: '07771-266001', officialPortalUrl: 'https://mcb.cg.gov.in' }] },
      { id: 'cg-mohla-manpur-ambagarh-chowki', name: 'Mohla-Manpur-Ambagarh Chowki', headquarters: 'Mohla', cities: [{ id: 'mohla', name: 'Mohla', type: 'Nagar Panchayat', lat: 20.5700, lng: 80.7400, boundary: { minLat: 20.5, maxLat: 20.64, minLng: 80.67, maxLng: 80.81 }, municipalCorporation: 'Mohla Nagar Panchayat', helplinePhone: '07747-222001', officialPortalUrl: 'https://mmac.cg.gov.in' }] },
      { id: 'cg-mungeli', name: 'Mungeli', headquarters: 'Mungeli', cities: [{ id: 'mungeli', name: 'Mungeli', type: 'Municipality', lat: 22.0700, lng: 81.6900, boundary: { minLat: 22.0, maxLat: 22.14, minLng: 81.62, maxLng: 81.76 }, municipalCorporation: 'Mungeli Municipality', helplinePhone: '07755-264001', officialPortalUrl: 'https://mungeli.gov.in' }] },
      { id: 'cg-narayanpur', name: 'Narayanpur', headquarters: 'Narayanpur', cities: [{ id: 'narayanpur', name: 'Narayanpur', type: 'Nagar Panchayat', lat: 19.7200, lng: 81.2500, boundary: { minLat: 19.65, maxLat: 19.79, minLng: 81.18, maxLng: 81.32 }, municipalCorporation: 'Narayanpur Nagar Panchayat', helplinePhone: '07781-252001', officialPortalUrl: 'https://narayanpur.gov.in' }] },
      { id: 'cg-raigarh', name: 'Raigarh', headquarters: 'Raigarh', cities: [{ id: 'raigarh', name: 'Raigarh', type: 'Municipal Corporation', lat: 21.9000, lng: 83.4000, boundary: { minLat: 21.82, maxLat: 21.98, minLng: 83.31, maxLng: 83.49 }, municipalCorporation: 'Raigarh Municipal Corporation', helplinePhone: '07762-222001', officialPortalUrl: 'https://raigarh.gov.in' }] },
      {
        id: 'cg-raipur',
        name: 'Raipur',
        headquarters: 'Raipur',
        alternateNames: 'Nava Raipur',
        cities: [
          {
            id: 'raipur',
            name: 'Raipur',
            type: 'Municipal Corporation',
            lat: 21.2514,
            lng: 81.6296,
            boundary: { minLat: 21.15, maxLat: 21.35, minLng: 81.52, maxLng: 81.75 },
            municipalCorporation: 'Raipur Municipal Corporation (RMC)',
            helplinePhone: '0771-2535780',
            officialPortalUrl: 'https://raipur.gov.in',
            populationDesc: '1.8 Million Citizens • 70 Wards • State Capital'
          }
        ]
      },
      { id: 'cg-rajnandgaon', name: 'Rajnandgaon', headquarters: 'Rajnandgaon', cities: [{ id: 'rajnandgaon', name: 'Rajnandgaon', type: 'Municipal Corporation', lat: 21.1000, lng: 81.0300, boundary: { minLat: 21.02, maxLat: 21.18, minLng: 80.95, maxLng: 81.11 }, municipalCorporation: 'Rajnandgaon Municipal Corporation', helplinePhone: '07744-222001', officialPortalUrl: 'https://rajnandgaon.nic.in' }] },
      { id: 'cg-sakti', name: 'Sakti', headquarters: 'Sakti', cities: [{ id: 'sakti', name: 'Sakti', type: 'Municipality', lat: 22.0200, lng: 82.9600, boundary: { minLat: 21.95, maxLat: 22.09, minLng: 82.89, maxLng: 83.03 }, municipalCorporation: 'Sakti Municipality', helplinePhone: '07757-222001', officialPortalUrl: 'https://sakti.cg.gov.in' }] },
      { id: 'cg-sarangarh-bilaigarh', name: 'Sarangarh-Bilaigarh', headquarters: 'Sarangarh', cities: [{ id: 'sarangarh', name: 'Sarangarh', type: 'Municipality', lat: 21.5900, lng: 83.0800, boundary: { minLat: 21.52, maxLat: 21.66, minLng: 83.01, maxLng: 83.15 }, municipalCorporation: 'Sarangarh Municipality', helplinePhone: '07768-232001', officialPortalUrl: 'https://sarangarh-bilaigarh.cg.gov.in' }] },
      { id: 'cg-sukma', name: 'Sukma', headquarters: 'Sukma', cities: [{ id: 'sukma', name: 'Sukma', type: 'Nagar Panchayat', lat: 18.4000, lng: 81.6700, boundary: { minLat: 18.33, maxLat: 18.47, minLng: 81.6, maxLng: 81.74 }, municipalCorporation: 'Sukma Nagar Panchayat', helplinePhone: '07864-284001', officialPortalUrl: 'https://sukma.gov.in' }] },
      { id: 'cg-surajpur', name: 'Surajpur', headquarters: 'Surajpur', cities: [{ id: 'surajpur', name: 'Surajpur', type: 'Municipality', lat: 23.2200, lng: 82.8700, boundary: { minLat: 23.15, maxLat: 23.29, minLng: 82.8, maxLng: 82.94 }, municipalCorporation: 'Surajpur Municipality', helplinePhone: '07775-266001', officialPortalUrl: 'https://surajpur.gov.in' }] },
      { id: 'cg-surguja', name: 'Surguja', headquarters: 'Ambikapur', alternateNames: 'Ambikapur', cities: [{ id: 'ambikapur', name: 'Ambikapur', type: 'Municipal Corporation', lat: 23.1200, lng: 83.2000, boundary: { minLat: 23.04, maxLat: 23.2, minLng: 83.12, maxLng: 83.28 }, municipalCorporation: 'Ambikapur Municipal Corporation', helplinePhone: '07774-242001', officialPortalUrl: 'https://surguja.gov.in' }] }
    ]
  },

  // 6. Dadra and Nagar Haveli and Daman and Diu (Union Territory - 3 districts)
  {
    id: 'dadra-and-nagar-haveli-and-daman-and-diu',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    code: 'DH',
    type: 'Union Territory',
    alternateNames: 'DNHDD, Daman and Diu',
    districts: [
      { id: 'dh-dadra-and-nagar-haveli', name: 'Dadra and Nagar Haveli', headquarters: 'Silvassa', cities: [{ id: 'silvassa', name: 'Silvassa', type: 'Municipal Council', lat: 20.2763, lng: 73.0083, boundary: { minLat: 20.2, maxLat: 20.35, minLng: 72.93, maxLng: 73.08 }, municipalCorporation: 'Silvassa Municipal Council', helplinePhone: '0260-2642001', officialPortalUrl: 'https://dnh.gov.in' }] },
      { id: 'dh-daman', name: 'Daman', headquarters: 'Daman', cities: [{ id: 'daman', name: 'Daman', type: 'Municipal Council', lat: 20.3974, lng: 72.8328, boundary: { minLat: 20.33, maxLat: 20.46, minLng: 72.78, maxLng: 72.89 }, municipalCorporation: 'Daman Municipal Council', helplinePhone: '0260-2250001', officialPortalUrl: 'https://daman.nic.in' }] },
      { id: 'dh-diu', name: 'Diu', headquarters: 'Diu', cities: [{ id: 'diu', name: 'Diu', type: 'Municipal Council', lat: 20.7144, lng: 70.9874, boundary: { minLat: 20.66, maxLat: 20.77, minLng: 70.92, maxLng: 71.04 }, municipalCorporation: 'Diu Municipal Council', helplinePhone: '02875-252001', officialPortalUrl: 'https://diu.gov.in' }] }
    ]
  }
];
