// North Zone: Delhi, Haryana, Himachal Pradesh, Jammu and Kashmir, Ladakh, Punjab, Rajasthan, Uttarakhand, Chandigarh
// Source: Local Government Directory (LGD), Census of India

module.exports = [
  // 1. Delhi (NCT of Delhi - 11 districts)
  {
    id: 'delhi',
    name: 'Delhi',
    code: 'DL',
    type: 'Union Territory',
    alternateNames: 'NCT of Delhi, National Capital Territory, Delhi-NCR, Dilli',
    districts: [
      {
        id: 'dl-central-delhi',
        name: 'Central Delhi',
        headquarters: 'Daryaganj',
        cities: [
          {
            id: 'delhi',
            name: 'Delhi-NCR',
            type: 'Municipal Corporation',
            lat: 28.6139,
            lng: 77.2090,
            boundary: { minLat: 28.4042, maxLat: 28.8828, minLng: 76.8381, maxLng: 77.3488 },
            municipalCorporation: 'Municipal Corporation of Delhi (MCD)',
            helplinePhone: '155305 / 011-23225211',
            officialPortalUrl: 'https://mcdonline.nic.in',
            populationDesc: '32.9 Million Citizens • 250 Wards • 12 Zones',
            alternateNames: 'National Capital, Dilli, Delhi Metro',
            localities: [
              { id: 'connaught-place', name: 'Connaught Place', pincode: '110001', wards: [{ number: 'NDMC-01', name: 'Connaught Place Ward', zonalOffice: 'NDMC Headquarters' }] },
              { id: 'karol-bagh', name: 'Karol Bagh', pincode: '110005', wards: [{ number: 'KB-82', name: 'Karol Bagh Central', zonalOffice: 'Karol Bagh Zone Office' }] },
              { id: 'chandni-chowk', name: 'Chandni Chowk', pincode: '110006', wards: [{ number: 'CT-76', name: 'Chandni Chowk Ward', zonalOffice: 'City-SP Zone' }] }
            ]
          }
        ]
      },
      { id: 'dl-east-delhi', name: 'East Delhi', headquarters: 'Preet Vihar', cities: [{ id: 'east-delhi', name: 'East Delhi', type: 'Municipal Corporation', lat: 28.6273, lng: 77.2784, boundary: { minLat: 28.58, maxLat: 28.7, minLng: 77.24, maxLng: 77.34 }, municipalCorporation: 'MCD Shahdara South Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-new-delhi', name: 'New Delhi', headquarters: 'Connaught Place', alternateNames: 'Lutyens Delhi', cities: [{ id: 'new-delhi', name: 'New Delhi', type: 'Municipal Council', lat: 28.6139, lng: 77.2090, boundary: { minLat: 28.56, maxLat: 28.66, minLng: 77.16, maxLng: 77.26 }, municipalCorporation: 'New Delhi Municipal Council (NDMC)', helplinePhone: '1533', officialPortalUrl: 'https://ndmc.gov.in', populationDesc: 'Seat of Government of India' }] },
      { id: 'dl-north-delhi', name: 'North Delhi', headquarters: 'Alipur', cities: [{ id: 'north-delhi', name: 'North Delhi', type: 'Municipal Corporation', lat: 28.7230, lng: 77.1720, boundary: { minLat: 28.68, maxLat: 28.82, minLng: 77.1, maxLng: 77.25 }, municipalCorporation: 'MCD Civil Lines Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-north-east-delhi', name: 'North East Delhi', headquarters: 'Nand Nagri', cities: [{ id: 'north-east-delhi', name: 'North East Delhi', type: 'Municipal Corporation', lat: 28.7041, lng: 77.2730, boundary: { minLat: 28.66, maxLat: 28.78, minLng: 77.23, maxLng: 77.32 }, municipalCorporation: 'MCD Shahdara North Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-north-west-delhi', name: 'North West Delhi', headquarters: 'Kanjhawala', cities: [{ id: 'north-west-delhi', name: 'North West Delhi', type: 'Municipal Corporation', lat: 28.7500, lng: 77.0500, boundary: { minLat: 28.68, maxLat: 28.85, minLng: 76.96, maxLng: 77.15 }, municipalCorporation: 'MCD Rohini Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-shahdara', name: 'Shahdara', headquarters: 'Shahdara', cities: [{ id: 'shahdara', name: 'Shahdara', type: 'Municipal Corporation', lat: 28.6738, lng: 77.2917, boundary: { minLat: 28.62, maxLat: 28.74, minLng: 77.25, maxLng: 77.34 }, municipalCorporation: 'MCD Shahdara Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-south-delhi', name: 'South Delhi', headquarters: 'Saket', cities: [{ id: 'south-delhi', name: 'South Delhi', type: 'Municipal Corporation', lat: 28.5244, lng: 77.2066, boundary: { minLat: 28.45, maxLat: 28.58, minLng: 77.12, maxLng: 77.28 }, municipalCorporation: 'MCD South Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-south-east-delhi', name: 'South East Delhi', headquarters: 'Lajpat Nagar', cities: [{ id: 'south-east-delhi', name: 'South East Delhi', type: 'Municipal Corporation', lat: 28.5677, lng: 77.2433, boundary: { minLat: 28.5, maxLat: 28.62, minLng: 77.2, maxLng: 77.32 }, municipalCorporation: 'MCD Central Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-south-west-delhi', name: 'South West Delhi', headquarters: 'Dwarka', cities: [{ id: 'south-west-delhi', name: 'South West Delhi', type: 'Municipal Corporation', lat: 28.5921, lng: 77.0460, boundary: { minLat: 28.5, maxLat: 28.66, minLng: 76.95, maxLng: 77.12 }, municipalCorporation: 'MCD Najafgarh Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] },
      { id: 'dl-west-delhi', name: 'West Delhi', headquarters: 'Shivaji Place', cities: [{ id: 'west-delhi', name: 'West Delhi', type: 'Municipal Corporation', lat: 28.6500, lng: 77.1000, boundary: { minLat: 28.6, maxLat: 28.72, minLng: 77.02, maxLng: 77.18 }, municipalCorporation: 'MCD West Zone', helplinePhone: '155305', officialPortalUrl: 'https://mcdonline.nic.in' }] }
    ]
  },

  // 2. Chandigarh (Union Territory - 1 district)
  {
    id: 'chandigarh',
    name: 'Chandigarh',
    code: 'CH',
    type: 'Union Territory',
    alternateNames: 'City Beautiful, Joint Capital of Punjab and Haryana',
    districts: [
      {
        id: 'ch-chandigarh',
        name: 'Chandigarh',
        headquarters: 'Chandigarh',
        cities: [
          {
            id: 'chandigarh',
            name: 'Chandigarh',
            type: 'Municipal Corporation',
            lat: 30.7333,
            lng: 76.7794,
            boundary: { minLat: 30.66, maxLat: 30.82, minLng: 76.7, maxLng: 76.86 },
            municipalCorporation: 'Municipal Corporation Chandigarh (MCC)',
            helplinePhone: '0172-2787200',
            officialPortalUrl: 'https://mcchandigarh.gov.in',
            populationDesc: '1.2 Million Citizens • 35 Wards • Union Territory & Capital'
          }
        ]
      }
    ]
  },

  // 3. Haryana (22 districts)
  {
    id: 'haryana',
    name: 'Haryana',
    code: 'HR',
    type: 'State',
    alternateNames: 'HR, Haryana State',
    districts: [
      { id: 'hr-ambala', name: 'Ambala', headquarters: 'Ambala', cities: [{ id: 'ambala', name: 'Ambala', type: 'Municipal Corporation', lat: 30.3782, lng: 76.7767, boundary: { minLat: 30.3, maxLat: 30.46, minLng: 76.7, maxLng: 76.86 }, municipalCorporation: 'Ambala Municipal Corporation', helplinePhone: '0171-2530001', officialPortalUrl: 'https://ambala.gov.in' }] },
      { id: 'hr-bhiwani', name: 'Bhiwani', headquarters: 'Bhiwani', cities: [{ id: 'bhiwani', name: 'Bhiwani', type: 'Municipal Council', lat: 28.7930, lng: 76.1390, boundary: { minLat: 28.72, maxLat: 28.87, minLng: 76.06, maxLng: 76.22 }, municipalCorporation: 'Bhiwani Municipal Council', helplinePhone: '01664-242001', officialPortalUrl: 'https://bhiwani.gov.in' }] },
      { id: 'hr-charkhi-dadri', name: 'Charkhi Dadri', headquarters: 'Charkhi Dadri', cities: [{ id: 'charkhi-dadri', name: 'Charkhi Dadri', type: 'Municipal Council', lat: 28.5900, lng: 76.2700, boundary: { minLat: 28.52, maxLat: 28.66, minLng: 76.2, maxLng: 76.34 }, municipalCorporation: 'Charkhi Dadri Municipal Council', helplinePhone: '01250-222001', officialPortalUrl: 'https://charkhidadri.gov.in' }] },
      { id: 'hr-faridabad', name: 'Faridabad', headquarters: 'Faridabad', cities: [{ id: 'faridabad', name: 'Faridabad', type: 'Municipal Corporation', lat: 28.4089, lng: 77.3178, boundary: { minLat: 28.3, maxLat: 28.52, minLng: 77.2, maxLng: 77.42 }, municipalCorporation: 'Municipal Corporation of Faridabad (MCF)', helplinePhone: '0129-2411001', officialPortalUrl: 'https://mcfbd.gov.in', populationDesc: '1.9 Million Citizens • 40 Wards' }] },
      { id: 'hr-fatehabad', name: 'Fatehabad', headquarters: 'Fatehabad', cities: [{ id: 'fatehabad', name: 'Fatehabad', type: 'Municipal Council', lat: 29.5167, lng: 75.4500, boundary: { minLat: 29.44, maxLat: 29.59, minLng: 75.37, maxLng: 75.53 }, municipalCorporation: 'Fatehabad Municipal Council', helplinePhone: '01667-220001', officialPortalUrl: 'https://fatehabad.nic.in' }] },
      {
        id: 'hr-gurugram',
        name: 'Gurugram',
        headquarters: 'Gurugram',
        alternateNames: 'Gurgaon, Millennium City',
        cities: [
          {
            id: 'gurugram',
            name: 'Gurugram',
            type: 'Municipal Corporation',
            lat: 28.4595,
            lng: 77.0266,
            boundary: { minLat: 28.35, maxLat: 28.56, minLng: 76.9, maxLng: 77.15 },
            municipalCorporation: 'Municipal Corporation of Gurugram (MCG)',
            helplinePhone: '1800-180-1817 / 0124-2741001',
            officialPortalUrl: 'https://mcg.gov.in',
            populationDesc: '1.5 Million Citizens • 35 Wards • Tech Hub of North India'
          },
          {
            id: 'manesar',
            name: 'Manesar',
            type: 'Municipal Corporation',
            lat: 28.3541,
            lng: 76.9389,
            boundary: { minLat: 28.28, maxLat: 28.42, minLng: 76.85, maxLng: 77.02 },
            municipalCorporation: 'Municipal Corporation Manesar (MCM)',
            helplinePhone: '0124-2290001',
            officialPortalUrl: 'https://mcmanesar.gov.in'
          }
        ]
      },
      { id: 'hr-hisar', name: 'Hisar', headquarters: 'Hisar', alternateNames: 'Hissar', cities: [{ id: 'hisar', name: 'Hisar', type: 'Municipal Corporation', lat: 29.1492, lng: 75.7217, boundary: { minLat: 29.07, maxLat: 29.23, minLng: 75.64, maxLng: 75.8 }, municipalCorporation: 'Hisar Municipal Corporation', helplinePhone: '01662-232001', officialPortalUrl: 'https://hisar.gov.in' }] },
      { id: 'hr-jhajjar', name: 'Jhajjar', headquarters: 'Jhajjar', cities: [{ id: 'jhajjar', name: 'Jhajjar', type: 'Municipal Council', lat: 28.6100, lng: 76.6500, boundary: { minLat: 28.54, maxLat: 28.68, minLng: 76.57, maxLng: 76.73 }, municipalCorporation: 'Jhajjar Municipal Council', helplinePhone: '01251-252001', officialPortalUrl: 'https://jhajjar.nic.in' }] },
      { id: 'hr-jind', name: 'Jind', headquarters: 'Jind', cities: [{ id: 'jind', name: 'Jind', type: 'Municipal Council', lat: 29.3200, lng: 76.3200, boundary: { minLat: 29.24, maxLat: 29.4, minLng: 76.24, maxLng: 76.4 }, municipalCorporation: 'Jind Municipal Council', helplinePhone: '01683-242001', officialPortalUrl: 'https://jind.gov.in' }] },
      { id: 'hr-kaithal', name: 'Kaithal', headquarters: 'Kaithal', cities: [{ id: 'kaithal', name: 'Kaithal', type: 'Municipal Council', lat: 29.8000, lng: 76.4000, boundary: { minLat: 29.73, maxLat: 29.87, minLng: 76.32, maxLng: 76.48 }, municipalCorporation: 'Kaithal Municipal Council', helplinePhone: '01746-234001', officialPortalUrl: 'https://kaithal.gov.in' }] },
      { id: 'hr-karnal', name: 'Karnal', headquarters: 'Karnal', alternateNames: 'Rice Bowl of India', cities: [{ id: 'karnal', name: 'Karnal', type: 'Municipal Corporation', lat: 29.6857, lng: 76.9905, boundary: { minLat: 29.6, maxLat: 29.77, minLng: 76.91, maxLng: 77.07 }, municipalCorporation: 'Karnal Municipal Corporation', helplinePhone: '0184-2252001', officialPortalUrl: 'https://karnal.gov.in' }] },
      { id: 'hr-kurukshetra', name: 'Kurukshetra', headquarters: 'Thanesar', alternateNames: 'Thanesar, Dharamakshetra', cities: [{ id: 'thanesar', name: 'Thanesar', type: 'Municipal Council', lat: 29.9695, lng: 76.8783, boundary: { minLat: 29.9, maxLat: 30.04, minLng: 76.8, maxLng: 76.96 }, municipalCorporation: 'Thanesar Municipal Council', helplinePhone: '01744-220001', officialPortalUrl: 'https://kurukshetra.gov.in' }] },
      { id: 'hr-mahendragarh', name: 'Mahendragarh', headquarters: 'Narnaul', alternateNames: 'Narnaul', cities: [{ id: 'narnaul', name: 'Narnaul', type: 'Municipal Council', lat: 28.0400, lng: 76.1100, boundary: { minLat: 27.97, maxLat: 28.11, minLng: 76.03, maxLng: 76.19 }, municipalCorporation: 'Narnaul Municipal Council', helplinePhone: '01282-252001', officialPortalUrl: 'https://mahendragarh.gov.in' }] },
      { id: 'hr-nuh', name: 'Nuh', headquarters: 'Nuh', alternateNames: 'Mewat', cities: [{ id: 'nuh', name: 'Nuh', type: 'Municipal Committee', lat: 28.1000, lng: 77.0000, boundary: { minLat: 28.03, maxLat: 28.17, minLng: 76.93, maxLng: 77.07 }, municipalCorporation: 'Nuh Municipal Committee', helplinePhone: '01267-274001', officialPortalUrl: 'https://nuh.gov.in' }] },
      { id: 'hr-palwal', name: 'Palwal', headquarters: 'Palwal', cities: [{ id: 'palwal', name: 'Palwal', type: 'Municipal Council', lat: 28.1400, lng: 77.3300, boundary: { minLat: 28.07, maxLat: 28.21, minLng: 77.25, maxLng: 77.41 }, municipalCorporation: 'Palwal Municipal Council', helplinePhone: '01275-240001', officialPortalUrl: 'https://palwal.gov.in' }] },
      { id: 'hr-panchkula', name: 'Panchkula', headquarters: 'Panchkula', cities: [{ id: 'panchkula', name: 'Panchkula', type: 'Municipal Corporation', lat: 30.6942, lng: 76.8606, boundary: { minLat: 30.62, maxLat: 30.77, minLng: 76.78, maxLng: 76.94 }, municipalCorporation: 'Panchkula Municipal Corporation', helplinePhone: '0172-2580001', officialPortalUrl: 'https://panchkula.nic.in' }] },
      { id: 'hr-panipat', name: 'Panipat', headquarters: 'Panipat', alternateNames: 'City of Weavers', cities: [{ id: 'panipat', name: 'Panipat', type: 'Municipal Corporation', lat: 29.3909, lng: 76.9635, boundary: { minLat: 29.31, maxLat: 29.47, minLng: 76.88, maxLng: 77.04 }, municipalCorporation: 'Panipat Municipal Corporation', helplinePhone: '0180-2642001', officialPortalUrl: 'https://panipat.gov.in' }] },
      { id: 'hr-rewari', name: 'Rewari', headquarters: 'Rewari', cities: [{ id: 'rewari', name: 'Rewari', type: 'Municipal Council', lat: 28.1800, lng: 76.6200, boundary: { minLat: 28.11, maxLat: 28.25, minLng: 76.54, maxLng: 76.7 }, municipalCorporation: 'Rewari Municipal Council', helplinePhone: '01274-225001', officialPortalUrl: 'https://rewari.gov.in' }] },
      { id: 'hr-rohtak', name: 'Rohtak', headquarters: 'Rohtak', cities: [{ id: 'rohtak', name: 'Rohtak', type: 'Municipal Corporation', lat: 28.8955, lng: 76.6066, boundary: { minLat: 28.81, maxLat: 28.98, minLng: 76.52, maxLng: 76.69 }, municipalCorporation: 'Rohtak Municipal Corporation', helplinePhone: '01262-255001', officialPortalUrl: 'https://rohtak.gov.in' }] },
      { id: 'hr-sirsa', name: 'Sirsa', headquarters: 'Sirsa', cities: [{ id: 'sirsa', name: 'Sirsa', type: 'Municipal Council', lat: 29.5333, lng: 75.0167, boundary: { minLat: 29.46, maxLat: 29.61, minLng: 74.94, maxLng: 75.09 }, municipalCorporation: 'Sirsa Municipal Council', helplinePhone: '01666-248001', officialPortalUrl: 'https://sirsa.gov.in' }] },
      { id: 'hr-sonipat', name: 'Sonipat', headquarters: 'Sonipat', alternateNames: 'Sonepat', cities: [{ id: 'sonipat', name: 'Sonipat', type: 'Municipal Corporation', lat: 28.9931, lng: 77.0151, boundary: { minLat: 28.91, maxLat: 29.07, minLng: 76.93, maxLng: 77.1 }, municipalCorporation: 'Sonipat Municipal Corporation', helplinePhone: '0130-2220001', officialPortalUrl: 'https://sonipat.nic.in' }] },
      { id: 'hr-yamunanagar', name: 'Yamunanagar', headquarters: 'Yamunanagar', alternateNames: 'Jagadhri', cities: [{ id: 'yamunanagar', name: 'Yamunanagar-Jagadhri', type: 'Municipal Corporation', lat: 30.1290, lng: 77.2674, boundary: { minLat: 30.05, maxLat: 30.21, minLng: 77.18, maxLng: 77.35 }, municipalCorporation: 'Yamunanagar-Jagadhri Municipal Corporation', helplinePhone: '01732-242001', officialPortalUrl: 'https://yamunanagar.nic.in' }] }
    ]
  },

  // 4. Himachal Pradesh (12 districts)
  {
    id: 'himachal-pradesh',
    name: 'Himachal Pradesh',
    code: 'HP',
    type: 'State',
    alternateNames: 'HP, Devbhoomi',
    districts: [
      { id: 'hp-bilaspur', name: 'Bilaspur', headquarters: 'Bilaspur', cities: [{ id: 'bilaspur-hp', name: 'Bilaspur', type: 'Municipal Council', lat: 31.3300, lng: 76.7600, boundary: { minLat: 31.26, maxLat: 31.4, minLng: 76.69, maxLng: 76.83 }, municipalCorporation: 'Bilaspur Municipal Council', helplinePhone: '01978-222001', officialPortalUrl: 'https://hpbilaspur.nic.in' }] },
      { id: 'hp-chamba', name: 'Chamba', headquarters: 'Chamba', cities: [{ id: 'chamba', name: 'Chamba', type: 'Municipal Council', lat: 32.5534, lng: 76.1258, boundary: { minLat: 32.48, maxLat: 32.62, minLng: 76.05, maxLng: 76.2 }, municipalCorporation: 'Chamba Municipal Council', helplinePhone: '01899-222001', officialPortalUrl: 'https://hpchamba.nic.in' }] },
      { id: 'hp-hamirpur', name: 'Hamirpur', headquarters: 'Hamirpur', cities: [{ id: 'hamirpur-hp', name: 'Hamirpur', type: 'Municipal Council', lat: 31.6800, lng: 76.5200, boundary: { minLat: 31.61, maxLat: 31.75, minLng: 76.45, maxLng: 76.59 }, municipalCorporation: 'Hamirpur Municipal Council', helplinePhone: '01972-222001', officialPortalUrl: 'https://hphamirpur.nic.in' }] },
      { id: 'hp-kangra', name: 'Kangra', headquarters: 'Dharamshala', alternateNames: 'Dharamshala', cities: [{ id: 'dharamshala', name: 'Dharamshala', type: 'Municipal Corporation', lat: 32.2190, lng: 76.3234, boundary: { minLat: 32.14, maxLat: 32.3, minLng: 76.24, maxLng: 76.4 }, municipalCorporation: 'Dharamshala Municipal Corporation', helplinePhone: '01892-222001', officialPortalUrl: 'https://hpkangra.nic.in' }] },
      { id: 'hp-kinnaur', name: 'Kinnaur', headquarters: 'Reckong Peo', cities: [{ id: 'reckong-peo', name: 'Reckong Peo', type: 'Town', lat: 31.5400, lng: 78.2700, boundary: { minLat: 31.47, maxLat: 31.61, minLng: 78.2, maxLng: 78.34 }, municipalCorporation: 'Reckong Peo Panchayat Admin', helplinePhone: '01786-222001', officialPortalUrl: 'https://hpkinnaur.nic.in' }] },
      { id: 'hp-kullu', name: 'Kullu', headquarters: 'Kullu', alternateNames: 'Valley of Gods', cities: [{ id: 'kullu', name: 'Kullu', type: 'Municipal Council', lat: 31.9566, lng: 77.1095, boundary: { minLat: 31.88, maxLat: 32.03, minLng: 77.03, maxLng: 77.19 }, municipalCorporation: 'Kullu Municipal Council', helplinePhone: '01902-222001', officialPortalUrl: 'https://hpkullu.nic.in' }] },
      { id: 'hp-lahaul-and-spiti', name: 'Lahaul and Spiti', headquarters: 'Keylong', cities: [{ id: 'keylong', name: 'Keylong', type: 'Town', lat: 32.5710, lng: 77.0320, boundary: { minLat: 32.5, maxLat: 32.64, minLng: 76.96, maxLng: 77.1 }, municipalCorporation: 'Keylong Panchayat Admin', helplinePhone: '01900-222001', officialPortalUrl: 'https://hplahaulspiti.nic.in' }] },
      { id: 'hp-mandi', name: 'Mandi', headquarters: 'Mandi', alternateNames: 'Varanasi of the Hills', cities: [{ id: 'mandi', name: 'Mandi', type: 'Municipal Corporation', lat: 31.7082, lng: 76.9320, boundary: { minLat: 31.63, maxLat: 31.78, minLng: 76.85, maxLng: 77.01 }, municipalCorporation: 'Mandi Municipal Corporation', helplinePhone: '01905-222001', officialPortalUrl: 'https://hpmandi.nic.in' }] },
      {
        id: 'hp-shimla',
        name: 'Shimla',
        headquarters: 'Shimla',
        alternateNames: 'Simla, Queen of Hills',
        cities: [
          {
            id: 'shimla',
            name: 'Shimla',
            type: 'Municipal Corporation',
            lat: 31.1048,
            lng: 77.1734,
            boundary: { minLat: 31.02, maxLat: 31.18, minLng: 77.08, maxLng: 77.26 },
            municipalCorporation: 'Shimla Municipal Corporation (SMC)',
            helplinePhone: '1916 / 0177-2802771',
            officialPortalUrl: 'https://shimlamc.hp.gov.in',
            populationDesc: 'State Capital of Himachal Pradesh • 34 Wards'
          }
        ]
      },
      { id: 'hp-sirmaur', name: 'Sirmaur', headquarters: 'Nahan', cities: [{ id: 'nahan', name: 'Nahan', type: 'Municipal Council', lat: 30.5599, lng: 77.2955, boundary: { minLat: 30.49, maxLat: 30.63, minLng: 77.22, maxLng: 77.37 }, municipalCorporation: 'Nahan Municipal Council', helplinePhone: '01702-222001', officialPortalUrl: 'https://hpsirmaur.nic.in' }] },
      { id: 'hp-solan', name: 'Solan', headquarters: 'Solan', alternateNames: 'Mushroom City of India', cities: [{ id: 'solan', name: 'Solan', type: 'Municipal Corporation', lat: 30.9045, lng: 77.0967, boundary: { minLat: 30.83, maxLat: 30.98, minLng: 77.02, maxLng: 77.17 }, municipalCorporation: 'Solan Municipal Corporation', helplinePhone: '01792-222001', officialPortalUrl: 'https://hpsolan.nic.in' }] },
      { id: 'hp-una', name: 'Una', headquarters: 'Una', cities: [{ id: 'una', name: 'Una', type: 'Municipal Council', lat: 31.4685, lng: 76.2708, boundary: { minLat: 31.4, maxLat: 31.54, minLng: 76.2, maxLng: 76.34 }, municipalCorporation: 'Una Municipal Council', helplinePhone: '01975-222001', officialPortalUrl: 'https://hpuna.nic.in' }] }
    ]
  },

  // 5. Jammu and Kashmir (Union Territory - 20 districts)
  {
    id: 'jammu-and-kashmir',
    name: 'Jammu and Kashmir',
    code: 'JK',
    type: 'Union Territory',
    alternateNames: 'J&K, Jammu & Kashmir',
    districts: [
      { id: 'jk-anantnag', name: 'Anantnag', headquarters: 'Anantnag', alternateNames: 'Islamabad', cities: [{ id: 'anantnag', name: 'Anantnag', type: 'Municipal Council', lat: 33.7311, lng: 75.1522, boundary: { minLat: 33.66, maxLat: 33.8, minLng: 75.08, maxLng: 75.22 }, municipalCorporation: 'Anantnag Municipal Council', helplinePhone: '01932-222001', officialPortalUrl: 'https://anantnag.nic.in' }] },
      { id: 'jk-bandipora', name: 'Bandipora', headquarters: 'Bandipora', cities: [{ id: 'bandipora', name: 'Bandipora', type: 'Municipal Committee', lat: 34.4200, lng: 74.6500, boundary: { minLat: 34.35, maxLat: 34.49, minLng: 74.58, maxLng: 74.72 }, municipalCorporation: 'Bandipora Municipal Committee', helplinePhone: '01957-225001', officialPortalUrl: 'https://bandipore.nic.in' }] },
      { id: 'jk-baramulla', name: 'Baramulla', headquarters: 'Baramulla', cities: [{ id: 'baramulla', name: 'Baramulla', type: 'Municipal Council', lat: 34.2000, lng: 74.3400, boundary: { minLat: 34.13, maxLat: 34.27, minLng: 74.27, maxLng: 74.41 }, municipalCorporation: 'Baramulla Municipal Council', helplinePhone: '01954-222001', officialPortalUrl: 'https://baramulla.nic.in' }] },
      { id: 'jk-budgam', name: 'Budgam', headquarters: 'Budgam', cities: [{ id: 'budgam', name: 'Budgam', type: 'Municipal Committee', lat: 34.0200, lng: 74.7200, boundary: { minLat: 33.95, maxLat: 34.09, minLng: 74.65, maxLng: 74.79 }, municipalCorporation: 'Budgam Municipal Committee', helplinePhone: '01951-255001', officialPortalUrl: 'https://budgam.nic.in' }] },
      { id: 'jk-doda', name: 'Doda', headquarters: 'Doda', cities: [{ id: 'doda', name: 'Doda', type: 'Municipal Committee', lat: 33.1500, lng: 75.5500, boundary: { minLat: 33.08, maxLat: 33.22, minLng: 75.48, maxLng: 75.62 }, municipalCorporation: 'Doda Municipal Committee', helplinePhone: '01996-233001', officialPortalUrl: 'https://doda.nic.in' }] },
      { id: 'jk-ganderbal', name: 'Ganderbal', headquarters: 'Ganderbal', cities: [{ id: 'ganderbal', name: 'Ganderbal', type: 'Municipal Committee', lat: 34.2200, lng: 74.7800, boundary: { minLat: 34.15, maxLat: 34.29, minLng: 74.71, maxLng: 74.85 }, municipalCorporation: 'Ganderbal Municipal Committee', helplinePhone: '0194-2416001', officialPortalUrl: 'https://ganderbal.nic.in' }] },
      { id: 'jk-jammu', name: 'Jammu', headquarters: 'Jammu', alternateNames: 'City of Temples', cities: [{ id: 'jammu', name: 'Jammu', type: 'Municipal Corporation', lat: 32.7266, lng: 74.8570, boundary: { minLat: 32.64, maxLat: 32.82, minLng: 74.76, maxLng: 74.96 }, municipalCorporation: 'Jammu Municipal Corporation (JMC)', helplinePhone: '0191-2520448', officialPortalUrl: 'https://jmc.nic.in', populationDesc: 'Winter Capital of J&K • 75 Wards' }] },
      { id: 'jk-kathua', name: 'Kathua', headquarters: 'Kathua', cities: [{ id: 'kathua', name: 'Kathua', type: 'Municipal Council', lat: 32.3700, lng: 75.5200, boundary: { minLat: 32.3, maxLat: 32.44, minLng: 75.45, maxLng: 75.59 }, municipalCorporation: 'Kathua Municipal Council', helplinePhone: '01922-234001', officialPortalUrl: 'https://kathua.nic.in' }] },
      { id: 'jk-kishtwar', name: 'Kishtwar', headquarters: 'Kishtwar', cities: [{ id: 'kishtwar', name: 'Kishtwar', type: 'Municipal Committee', lat: 33.3200, lng: 75.7700, boundary: { minLat: 33.25, maxLat: 33.39, minLng: 75.7, maxLng: 75.84 }, municipalCorporation: 'Kishtwar Municipal Committee', helplinePhone: '01995-259001', officialPortalUrl: 'https://kishtwar.nic.in' }] },
      { id: 'jk-kulgam', name: 'Kulgam', headquarters: 'Kulgam', cities: [{ id: 'kulgam', name: 'Kulgam', type: 'Municipal Committee', lat: 33.6500, lng: 75.0200, boundary: { minLat: 33.58, maxLat: 33.72, minLng: 74.95, maxLng: 75.09 }, municipalCorporation: 'Kulgam Municipal Committee', helplinePhone: '01931-260001', officialPortalUrl: 'https://kulgam.nic.in' }] },
      { id: 'jk-kupwara', name: 'Kupwara', headquarters: 'Kupwara', cities: [{ id: 'kupwara', name: 'Kupwara', type: 'Municipal Committee', lat: 34.5300, lng: 74.2500, boundary: { minLat: 34.46, maxLat: 34.6, minLng: 74.18, maxLng: 74.32 }, municipalCorporation: 'Kupwara Municipal Committee', helplinePhone: '01955-252001', officialPortalUrl: 'https://kupwara.nic.in' }] },
      { id: 'jk-poonch', name: 'Poonch', headquarters: 'Poonch', cities: [{ id: 'poonch', name: 'Poonch', type: 'Municipal Committee', lat: 33.7700, lng: 74.1000, boundary: { minLat: 33.7, maxLat: 33.84, minLng: 74.03, maxLng: 74.17 }, municipalCorporation: 'Poonch Municipal Committee', helplinePhone: '01965-220001', officialPortalUrl: 'https://poonch.nic.in' }] },
      { id: 'jk-pulwama', name: 'Pulwama', headquarters: 'Pulwama', cities: [{ id: 'pulwama', name: 'Pulwama', type: 'Municipal Committee', lat: 33.8700, lng: 74.8900, boundary: { minLat: 33.8, maxLat: 33.94, minLng: 74.82, maxLng: 74.96 }, municipalCorporation: 'Pulwama Municipal Committee', helplinePhone: '01933-241001', officialPortalUrl: 'https://pulwama.nic.in' }] },
      { id: 'jk-rajouri', name: 'Rajouri', headquarters: 'Rajouri', cities: [{ id: 'rajouri', name: 'Rajouri', type: 'Municipal Committee', lat: 33.3800, lng: 74.3000, boundary: { minLat: 33.31, maxLat: 33.45, minLng: 74.23, maxLng: 74.37 }, municipalCorporation: 'Rajouri Municipal Committee', helplinePhone: '01962-262001', officialPortalUrl: 'https://rajouri.nic.in' }] },
      { id: 'jk-ramban', name: 'Ramban', headquarters: 'Ramban', cities: [{ id: 'ramban', name: 'Ramban', type: 'Municipal Committee', lat: 33.2400, lng: 75.2500, boundary: { minLat: 33.17, maxLat: 33.31, minLng: 75.18, maxLng: 75.32 }, municipalCorporation: 'Ramban Municipal Committee', helplinePhone: '01998-266001', officialPortalUrl: 'https://ramban.nic.in' }] },
      { id: 'jk-reasi', name: 'Reasi', headquarters: 'Reasi', cities: [{ id: 'reasi', name: 'Reasi', type: 'Municipal Committee', lat: 33.0800, lng: 74.8300, boundary: { minLat: 33.01, maxLat: 33.15, minLng: 74.76, maxLng: 74.9 }, municipalCorporation: 'Reasi Municipal Committee', helplinePhone: '01991-245001', officialPortalUrl: 'https://reasi.nic.in' }] },
      { id: 'jk-samba', name: 'Samba', headquarters: 'Samba', cities: [{ id: 'samba', name: 'Samba', type: 'Municipal Committee', lat: 32.5600, lng: 75.1200, boundary: { minLat: 32.49, maxLat: 32.63, minLng: 75.05, maxLng: 75.19 }, municipalCorporation: 'Samba Municipal Committee', helplinePhone: '01923-243001', officialPortalUrl: 'https://samba.nic.in' }] },
      { id: 'jk-shopian', name: 'Shopian', headquarters: 'Shopian', cities: [{ id: 'shopian', name: 'Shopian', type: 'Municipal Committee', lat: 33.7200, lng: 74.8300, boundary: { minLat: 33.65, maxLat: 33.79, minLng: 74.76, maxLng: 74.9 }, municipalCorporation: 'Shopian Municipal Committee', helplinePhone: '01933-260001', officialPortalUrl: 'https://shopian.nic.in' }] },
      {
        id: 'jk-srinagar',
        name: 'Srinagar',
        headquarters: 'Srinagar',
        cities: [
          {
            id: 'srinagar',
            name: 'Srinagar',
            type: 'Municipal Corporation',
            lat: 34.0837,
            lng: 74.7973,
            boundary: { minLat: 34.0, maxLat: 34.18, minLng: 74.7, maxLng: 74.9 },
            municipalCorporation: 'Srinagar Municipal Corporation (SMC)',
            helplinePhone: '0194-2474499',
            officialPortalUrl: 'https://smcsrinagar.in',
            populationDesc: 'Summer Capital of J&K • 35 Wards'
          }
        ]
      },
      { id: 'jk-udhampur', name: 'Udhampur', headquarters: 'Udhampur', cities: [{ id: 'udhampur', name: 'Udhampur', type: 'Municipal Council', lat: 32.9300, lng: 75.1400, boundary: { minLat: 32.86, maxLat: 33.0, minLng: 75.07, maxLng: 75.21 }, municipalCorporation: 'Udhampur Municipal Council', helplinePhone: '01992-270001', officialPortalUrl: 'https://udhampur.nic.in' }] }
    ]
  },

  // 6. Ladakh (Union Territory - 2 districts)
  {
    id: 'ladakh',
    name: 'Ladakh',
    code: 'LA',
    type: 'Union Territory',
    alternateNames: 'Land of High Passes',
    districts: [
      { id: 'la-leh', name: 'Leh', headquarters: 'Leh', cities: [{ id: 'leh', name: 'Leh', type: 'Municipal Committee', lat: 34.1526, lng: 77.5771, boundary: { minLat: 34.08, maxLat: 34.22, minLng: 77.5, maxLng: 77.65 }, municipalCorporation: 'Municipal Committee Leh', helplinePhone: '01982-252001', officialPortalUrl: 'https://leh.nic.in', populationDesc: 'Joint Capital of UT Ladakh' }] },
      { id: 'la-kargil', name: 'Kargil', headquarters: 'Kargil', cities: [{ id: 'kargil', name: 'Kargil', type: 'Municipal Committee', lat: 34.5539, lng: 76.1349, boundary: { minLat: 34.48, maxLat: 34.62, minLng: 76.06, maxLng: 76.2 }, municipalCorporation: 'Municipal Committee Kargil', helplinePhone: '01985-232001', officialPortalUrl: 'https://kargil.nic.in' }] }
    ]
  },

  // 7. Punjab (23 districts)
  {
    id: 'punjab',
    name: 'Punjab',
    code: 'PB',
    type: 'State',
    alternateNames: 'PB, Land of Five Rivers',
    districts: [
      { id: 'pb-amritsar', name: 'Amritsar', headquarters: 'Amritsar', alternateNames: 'Holy City, Golden Temple City', cities: [{ id: 'amritsar', name: 'Amritsar', type: 'Municipal Corporation', lat: 31.6340, lng: 74.8723, boundary: { minLat: 31.54, maxLat: 31.72, minLng: 74.78, maxLng: 74.96 }, municipalCorporation: 'Municipal Corporation Amritsar', helplinePhone: '0183-2545001', officialPortalUrl: 'https://amritsarcorp.com', populationDesc: '1.4 Million Citizens • 85 Wards' }] },
      { id: 'pb-barnala', name: 'Barnala', headquarters: 'Barnala', cities: [{ id: 'barnala', name: 'Barnala', type: 'Municipal Council', lat: 30.3800, lng: 75.5500, boundary: { minLat: 30.31, maxLat: 30.45, minLng: 75.48, maxLng: 75.62 }, municipalCorporation: 'Barnala Municipal Council', helplinePhone: '01679-242001', officialPortalUrl: 'https://barnala.gov.in' }] },
      { id: 'pb-bathinda', name: 'Bathinda', headquarters: 'Bathinda', alternateNames: 'Bhatinda', cities: [{ id: 'bathinda', name: 'Bathinda', type: 'Municipal Corporation', lat: 30.2110, lng: 74.9455, boundary: { minLat: 30.13, maxLat: 30.29, minLng: 74.86, maxLng: 75.03 }, municipalCorporation: 'Municipal Corporation Bathinda', helplinePhone: '0164-2252001', officialPortalUrl: 'https://bathinda.nic.in' }] },
      { id: 'pb-faridkot', name: 'Faridkot', headquarters: 'Faridkot', cities: [{ id: 'faridkot', name: 'Faridkot', type: 'Municipal Council', lat: 30.6700, lng: 74.7600, boundary: { minLat: 30.6, maxLat: 30.74, minLng: 74.69, maxLng: 74.83 }, municipalCorporation: 'Faridkot Municipal Council', helplinePhone: '01639-250001', officialPortalUrl: 'https://faridkot.nic.in' }] },
      { id: 'pb-fatehgarh-sahib', name: 'Fatehgarh Sahib', headquarters: 'Sirhind', cities: [{ id: 'sirhind', name: 'Sirhind-Fatehgarh Sahib', type: 'Municipal Council', lat: 30.6400, lng: 76.4000, boundary: { minLat: 30.57, maxLat: 30.71, minLng: 76.33, maxLng: 76.47 }, municipalCorporation: 'Sirhind Municipal Council', helplinePhone: '01763-232001', officialPortalUrl: 'https://fatehgarhsahib.nic.in' }] },
      { id: 'pb-fazilka', name: 'Fazilka', headquarters: 'Fazilka', cities: [{ id: 'fazilka', name: 'Fazilka', type: 'Municipal Council', lat: 30.4000, lng: 74.0300, boundary: { minLat: 30.33, maxLat: 30.47, minLng: 73.96, maxLng: 74.1 }, municipalCorporation: 'Fazilka Municipal Council', helplinePhone: '01638-262001', officialPortalUrl: 'https://fazilka.nic.in' }] },
      { id: 'pb-ferozepur', name: 'Ferozepur', headquarters: 'Ferozepur', alternateNames: 'Firozpur', cities: [{ id: 'ferozepur', name: 'Ferozepur', type: 'Municipal Council', lat: 30.9200, lng: 74.6000, boundary: { minLat: 30.85, maxLat: 30.99, minLng: 74.53, maxLng: 74.67 }, municipalCorporation: 'Ferozepur Municipal Council', helplinePhone: '01632-244001', officialPortalUrl: 'https://ferozepur.nic.in' }] },
      { id: 'pb-gurdaspur', name: 'Gurdaspur', headquarters: 'Gurdaspur', cities: [{ id: 'gurdaspur', name: 'Gurdaspur', type: 'Municipal Council', lat: 32.0333, lng: 75.4000, boundary: { minLat: 31.96, maxLat: 32.1, minLng: 75.33, maxLng: 75.47 }, municipalCorporation: 'Gurdaspur Municipal Council', helplinePhone: '01874-242001', officialPortalUrl: 'https://gurdaspur.nic.in' }] },
      { id: 'pb-hoshiarpur', name: 'Hoshiarpur', headquarters: 'Hoshiarpur', cities: [{ id: 'hoshiarpur', name: 'Hoshiarpur', type: 'Municipal Corporation', lat: 31.5300, lng: 75.9200, boundary: { minLat: 31.45, maxLat: 31.61, minLng: 75.84, maxLng: 76.0 }, municipalCorporation: 'Municipal Corporation Hoshiarpur', helplinePhone: '01882-220001', officialPortalUrl: 'https://hoshiarpur.nic.in' }] },
      { id: 'pb-jalandhar', name: 'Jalandhar', headquarters: 'Jalandhar', alternateNames: 'Jullundur, Sports City', cities: [{ id: 'jalandhar', name: 'Jalandhar', type: 'Municipal Corporation', lat: 31.3260, lng: 75.5762, boundary: { minLat: 31.24, maxLat: 31.4, minLng: 75.48, maxLng: 75.66 }, municipalCorporation: 'Municipal Corporation Jalandhar (MCJ)', helplinePhone: '0181-2227015', officialPortalUrl: 'https://mcjalandhar.in', populationDesc: '1.2 Million Citizens • 80 Wards' }] },
      { id: 'pb-kapurthala', name: 'Kapurthala', headquarters: 'Kapurthala', alternateNames: 'City of Palaces', cities: [{ id: 'kapurthala', name: 'Kapurthala', type: 'Municipal Corporation', lat: 31.3800, lng: 75.3800, boundary: { minLat: 31.31, maxLat: 31.45, minLng: 75.31, maxLng: 75.45 }, municipalCorporation: 'Municipal Corporation Kapurthala', helplinePhone: '01822-232001', officialPortalUrl: 'https://kapurthala.nic.in' }] },
      {
        id: 'pb-ludhiana',
        name: 'Ludhiana',
        headquarters: 'Ludhiana',
        alternateNames: 'Manchester of India, Industrial Capital',
        cities: [
          {
            id: 'ludhiana',
            name: 'Ludhiana',
            type: 'Municipal Corporation',
            lat: 30.9010,
            lng: 75.8573,
            boundary: { minLat: 30.8, maxLat: 31.02, minLng: 75.74, maxLng: 75.98 },
            municipalCorporation: 'Municipal Corporation Ludhiana (MCL)',
            helplinePhone: '0161-2446900',
            officialPortalUrl: 'https://mcludhiana.gov.in',
            populationDesc: '1.9 Million Citizens • 95 Wards • 4 Zones'
          }
        ]
      },
      { id: 'pb-malerkotla', name: 'Malerkotla', headquarters: 'Malerkotla', cities: [{ id: 'malerkotla', name: 'Malerkotla', type: 'Municipal Council', lat: 30.5200, lng: 75.8800, boundary: { minLat: 30.45, maxLat: 30.59, minLng: 75.81, maxLng: 75.95 }, municipalCorporation: 'Malerkotla Municipal Council', helplinePhone: '01675-252001', officialPortalUrl: 'https://malerkotla.nic.in' }] },
      { id: 'pb-mansa', name: 'Mansa', headquarters: 'Mansa', cities: [{ id: 'mansa', name: 'Mansa', type: 'Municipal Council', lat: 29.9800, lng: 75.3800, boundary: { minLat: 29.91, maxLat: 30.05, minLng: 75.31, maxLng: 75.45 }, municipalCorporation: 'Mansa Municipal Council', helplinePhone: '01652-228001', officialPortalUrl: 'https://mansa.nic.in' }] },
      { id: 'pb-moga', name: 'Moga', headquarters: 'Moga', cities: [{ id: 'moga', name: 'Moga', type: 'Municipal Corporation', lat: 30.8167, lng: 75.1667, boundary: { minLat: 30.74, maxLat: 30.89, minLng: 75.09, maxLng: 75.24 }, municipalCorporation: 'Municipal Corporation Moga', helplinePhone: '01636-222001', officialPortalUrl: 'https://moga.nic.in' }] },
      { id: 'pb-sri-muktsar-sahib', name: 'Sri Muktsar Sahib', headquarters: 'Sri Muktsar Sahib', alternateNames: 'Muktsar', cities: [{ id: 'muktsar', name: 'Sri Muktsar Sahib', type: 'Municipal Council', lat: 30.4800, lng: 74.5200, boundary: { minLat: 30.41, maxLat: 30.55, minLng: 74.45, maxLng: 74.59 }, municipalCorporation: 'Sri Muktsar Sahib Municipal Council', helplinePhone: '01633-262001', officialPortalUrl: 'https://muktsar.nic.in' }] },
      { id: 'pb-pathankot', name: 'Pathankot', headquarters: 'Pathankot', cities: [{ id: 'pathankot', name: 'Pathankot', type: 'Municipal Corporation', lat: 32.2689, lng: 75.6499, boundary: { minLat: 32.19, maxLat: 32.34, minLng: 75.57, maxLng: 75.72 }, municipalCorporation: 'Municipal Corporation Pathankot', helplinePhone: '0186-2220001', officialPortalUrl: 'https://pathankot.nic.in' }] },
      { id: 'pb-patiala', name: 'Patiala', headquarters: 'Patiala', alternateNames: 'Royal City', cities: [{ id: 'patiala', name: 'Patiala', type: 'Municipal Corporation', lat: 30.3398, lng: 76.3869, boundary: { minLat: 30.25, maxLat: 30.42, minLng: 76.3, maxLng: 76.47 }, municipalCorporation: 'Municipal Corporation Patiala', helplinePhone: '0175-2211001', officialPortalUrl: 'https://patiala.nic.in' }] },
      { id: 'pb-rupnagar', name: 'Rupnagar', headquarters: 'Rupnagar', alternateNames: 'Ropar', cities: [{ id: 'rupnagar', name: 'Rupnagar', type: 'Municipal Council', lat: 30.9700, lng: 76.5300, boundary: { minLat: 30.9, maxLat: 31.04, minLng: 76.46, maxLng: 76.6 }, municipalCorporation: 'Rupnagar Municipal Council', helplinePhone: '01881-222001', officialPortalUrl: 'https://rupnagar.nic.in' }] },
      { id: 'pb-sas-nagar', name: 'Sahibzada Ajit Singh Nagar', headquarters: 'Mohali', alternateNames: 'Mohali, SAS Nagar', cities: [{ id: 'mohali', name: 'Mohali', type: 'Municipal Corporation', lat: 30.7046, lng: 76.7179, boundary: { minLat: 30.62, maxLat: 30.78, minLng: 76.64, maxLng: 76.8 }, municipalCorporation: 'Municipal Corporation SAS Nagar (Mohali)', helplinePhone: '0172-5044900', officialPortalUrl: 'https://mcmohali.org' }] },
      { id: 'pb-sbs-nagar', name: 'Shahid Bhagat Singh Nagar', headquarters: 'Nawanshahr', alternateNames: 'Nawanshahr', cities: [{ id: 'nawanshahr', name: 'Nawanshahr', type: 'Municipal Council', lat: 31.1300, lng: 76.1200, boundary: { minLat: 31.06, maxLat: 31.2, minLng: 76.05, maxLng: 76.19 }, municipalCorporation: 'Nawanshahr Municipal Council', helplinePhone: '01823-222001', officialPortalUrl: 'https://nawanshahr.nic.in' }] },
      { id: 'pb-sangrur', name: 'Sangrur', headquarters: 'Sangrur', cities: [{ id: 'sangrur', name: 'Sangrur', type: 'Municipal Council', lat: 30.2500, lng: 75.8400, boundary: { minLat: 30.18, maxLat: 30.32, minLng: 75.77, maxLng: 75.91 }, municipalCorporation: 'Sangrur Municipal Council', helplinePhone: '01672-234001', officialPortalUrl: 'https://sangrur.nic.in' }] },
      { id: 'pb-tarn-taran', name: 'Tarn Taran', headquarters: 'Tarn Taran Sahib', cities: [{ id: 'tarn-taran', name: 'Tarn Taran Sahib', type: 'Municipal Council', lat: 31.4500, lng: 74.9300, boundary: { minLat: 31.38, maxLat: 31.52, minLng: 74.86, maxLng: 75.0 }, municipalCorporation: 'Tarn Taran Municipal Council', helplinePhone: '01852-222001', officialPortalUrl: 'https://tarntaran.nic.in' }] }
    ]
  },

  // 8. Rajasthan (50 districts)
  {
    id: 'rajasthan',
    name: 'Rajasthan',
    code: 'RJ',
    type: 'State',
    alternateNames: 'RJ, Land of Kings',
    districts: [
      { id: 'rj-ajmer', name: 'Ajmer', headquarters: 'Ajmer', cities: [{ id: 'ajmer', name: 'Ajmer', type: 'Municipal Corporation', lat: 26.4499, lng: 74.6399, boundary: { minLat: 26.36, maxLat: 26.54, minLng: 74.55, maxLng: 74.73 }, municipalCorporation: 'Ajmer Municipal Corporation', helplinePhone: '0145-2429977', officialPortalUrl: 'https://ajmermc.org' }] },
      { id: 'rj-alwar', name: 'Alwar', headquarters: 'Alwar', cities: [{ id: 'alwar', name: 'Alwar', type: 'Municipal Corporation', lat: 27.5530, lng: 76.6346, boundary: { minLat: 27.47, maxLat: 27.63, minLng: 76.56, maxLng: 76.71 }, municipalCorporation: 'Alwar Municipal Corporation', helplinePhone: '0144-2338001', officialPortalUrl: 'https://alwar.rajasthan.gov.in' }] },
      { id: 'rj-anupgarh', name: 'Anupgarh', headquarters: 'Anupgarh', cities: [{ id: 'anupgarh', name: 'Anupgarh', type: 'Municipal Council', lat: 29.1900, lng: 73.2100, boundary: { minLat: 29.12, maxLat: 29.26, minLng: 73.14, maxLng: 73.28 }, municipalCorporation: 'Anupgarh Municipality', helplinePhone: '01500-222001', officialPortalUrl: 'https://anupgarh.rajasthan.gov.in' }] },
      { id: 'rj-balotra', name: 'Balotra', headquarters: 'Balotra', cities: [{ id: 'balotra', name: 'Balotra', type: 'Municipal Council', lat: 25.8300, lng: 72.2400, boundary: { minLat: 25.76, maxLat: 25.9, minLng: 72.17, maxLng: 72.31 }, municipalCorporation: 'Balotra Municipality', helplinePhone: '02988-222001', officialPortalUrl: 'https://balotra.rajasthan.gov.in' }] },
      { id: 'rj-banswara', name: 'Banswara', headquarters: 'Banswara', cities: [{ id: 'banswara', name: 'Banswara', type: 'Municipal Council', lat: 23.5500, lng: 74.4500, boundary: { minLat: 23.48, maxLat: 23.62, minLng: 74.38, maxLng: 74.52 }, municipalCorporation: 'Banswara Municipal Council', helplinePhone: '02962-242001', officialPortalUrl: 'https://banswara.rajasthan.gov.in' }] },
      { id: 'rj-baran', name: 'Baran', headquarters: 'Baran', cities: [{ id: 'baran', name: 'Baran', type: 'Municipal Council', lat: 25.1000, lng: 76.5167, boundary: { minLat: 25.03, maxLat: 25.17, minLng: 76.44, maxLng: 76.58 }, municipalCorporation: 'Baran Municipal Council', helplinePhone: '07453-237001', officialPortalUrl: 'https://baran.rajasthan.gov.in' }] },
      { id: 'rj-barmer', name: 'Barmer', headquarters: 'Barmer', cities: [{ id: 'barmer', name: 'Barmer', type: 'Municipal Council', lat: 25.7500, lng: 71.3833, boundary: { minLat: 25.68, maxLat: 25.82, minLng: 71.31, maxLng: 71.45 }, municipalCorporation: 'Barmer Municipal Council', helplinePhone: '02982-220001', officialPortalUrl: 'https://barmer.rajasthan.gov.in' }] },
      { id: 'rj-beawar', name: 'Beawar', headquarters: 'Beawar', cities: [{ id: 'beawar', name: 'Beawar', type: 'Municipal Council', lat: 26.1000, lng: 74.3200, boundary: { minLat: 26.03, maxLat: 26.17, minLng: 74.25, maxLng: 74.39 }, municipalCorporation: 'Beawar Municipal Council', helplinePhone: '01462-252001', officialPortalUrl: 'https://beawar.rajasthan.gov.in' }] },
      { id: 'rj-bharatpur', name: 'Bharatpur', headquarters: 'Bharatpur', alternateNames: 'Lohagarh', cities: [{ id: 'bharatpur', name: 'Bharatpur', type: 'Municipal Corporation', lat: 27.2173, lng: 77.4900, boundary: { minLat: 27.13, maxLat: 27.3, minLng: 77.41, maxLng: 77.57 }, municipalCorporation: 'Bharatpur Municipal Corporation', helplinePhone: '05644-222001', officialPortalUrl: 'https://bharatpur.rajasthan.gov.in' }] },
      { id: 'rj-bhilwara', name: 'Bhilwara', headquarters: 'Bhilwara', alternateNames: 'Textile City', cities: [{ id: 'bhilwara', name: 'Bhilwara', type: 'Municipal Council', lat: 25.3500, lng: 74.6333, boundary: { minLat: 25.27, maxLat: 25.43, minLng: 74.55, maxLng: 74.71 }, municipalCorporation: 'Bhilwara Municipal Council', helplinePhone: '01482-232001', officialPortalUrl: 'https://bhilwara.rajasthan.gov.in' }] },
      { id: 'rj-bikaner', name: 'Bikaner', headquarters: 'Bikaner', cities: [{ id: 'bikaner', name: 'Bikaner', type: 'Municipal Corporation', lat: 28.0229, lng: 73.3119, boundary: { minLat: 27.93, maxLat: 28.11, minLng: 73.22, maxLng: 73.4 }, municipalCorporation: 'Bikaner Municipal Corporation', helplinePhone: '0151-2226001', officialPortalUrl: 'https://bikaner.rajasthan.gov.in' }] },
      { id: 'rj-bundi', name: 'Bundi', headquarters: 'Bundi', cities: [{ id: 'bundi', name: 'Bundi', type: 'Municipal Council', lat: 25.4400, lng: 75.6400, boundary: { minLat: 25.37, maxLat: 25.51, minLng: 75.57, maxLng: 75.71 }, municipalCorporation: 'Bundi Municipal Council', helplinePhone: '0747-2442001', officialPortalUrl: 'https://bundi.rajasthan.gov.in' }] },
      { id: 'rj-chittorgarh', name: 'Chittorgarh', headquarters: 'Chittorgarh', alternateNames: 'Chittor', cities: [{ id: 'chittorgarh', name: 'Chittorgarh', type: 'Municipal Council', lat: 24.8887, lng: 74.6269, boundary: { minLat: 24.81, maxLat: 24.96, minLng: 74.55, maxLng: 74.7 }, municipalCorporation: 'Chittorgarh Municipal Council', helplinePhone: '01472-241001', officialPortalUrl: 'https://chittorgarh.rajasthan.gov.in' }] },
      { id: 'rj-churu', name: 'Churu', headquarters: 'Churu', cities: [{ id: 'churu', name: 'Churu', type: 'Municipal Council', lat: 28.3000, lng: 74.9700, boundary: { minLat: 28.23, maxLat: 28.37, minLng: 74.9, maxLng: 75.04 }, municipalCorporation: 'Churu Municipal Council', helplinePhone: '01562-250001', officialPortalUrl: 'https://churu.rajasthan.gov.in' }] },
      { id: 'rj-dausa', name: 'Dausa', headquarters: 'Dausa', cities: [{ id: 'dausa', name: 'Dausa', type: 'Municipal Council', lat: 26.8900, lng: 76.3300, boundary: { minLat: 26.82, maxLat: 26.96, minLng: 76.26, maxLng: 76.4 }, municipalCorporation: 'Dausa Municipal Council', helplinePhone: '01427-223001', officialPortalUrl: 'https://dausa.rajasthan.gov.in' }] },
      { id: 'rj-deeg', name: 'Deeg', headquarters: 'Deeg', cities: [{ id: 'deeg', name: 'Deeg', type: 'Municipal Council', lat: 27.4700, lng: 77.3300, boundary: { minLat: 27.4, maxLat: 27.54, minLng: 77.26, maxLng: 77.4 }, municipalCorporation: 'Deeg Municipal Council', helplinePhone: '05641-222001', officialPortalUrl: 'https://deeg.rajasthan.gov.in' }] },
      { id: 'rj-didwana-kuchaman', name: 'Didwana-Kuchaman', headquarters: 'Kuchaman City', cities: [{ id: 'kuchaman', name: 'Kuchaman City', type: 'Municipal Council', lat: 27.1500, lng: 74.8500, boundary: { minLat: 27.08, maxLat: 27.22, minLng: 74.78, maxLng: 74.92 }, municipalCorporation: 'Kuchaman City Municipality', helplinePhone: '01586-220001', officialPortalUrl: 'https://didwana-kuchaman.rajasthan.gov.in' }] },
      { id: 'rj-dholpur', name: 'Dholpur', headquarters: 'Dholpur', alternateNames: 'Dholepur', cities: [{ id: 'dholpur', name: 'Dholpur', type: 'Municipal Council', lat: 26.7000, lng: 77.9000, boundary: { minLat: 26.63, maxLat: 26.77, minLng: 77.83, maxLng: 77.97 }, municipalCorporation: 'Dholpur Municipal Council', helplinePhone: '05642-220001', officialPortalUrl: 'https://dholpur.rajasthan.gov.in' }] },
      { id: 'rj-dudu', name: 'Dudu', headquarters: 'Dudu', cities: [{ id: 'dudu', name: 'Dudu', type: 'Municipal Council', lat: 26.6800, lng: 75.2300, boundary: { minLat: 26.61, maxLat: 26.75, minLng: 75.16, maxLng: 75.3 }, municipalCorporation: 'Dudu Municipality', helplinePhone: '01428-222001', officialPortalUrl: 'https://dudu.rajasthan.gov.in' }] },
      { id: 'rj-dungarpur', name: 'Dungarpur', headquarters: 'Dungarpur', cities: [{ id: 'dungarpur', name: 'Dungarpur', type: 'Municipal Council', lat: 23.8400, lng: 73.7200, boundary: { minLat: 23.77, maxLat: 23.91, minLng: 73.65, maxLng: 73.79 }, municipalCorporation: 'Dungarpur Municipal Council', helplinePhone: '02964-232001', officialPortalUrl: 'https://dungarpur.rajasthan.gov.in' }] },
      { id: 'rj-gangapur-city', name: 'Gangapur City', headquarters: 'Gangapur City', cities: [{ id: 'gangapur-city', name: 'Gangapur City', type: 'Municipal Council', lat: 26.4700, lng: 76.7200, boundary: { minLat: 26.4, maxLat: 26.54, minLng: 76.65, maxLng: 76.79 }, municipalCorporation: 'Gangapur City Council', helplinePhone: '07463-232001', officialPortalUrl: 'https://gangapurcity.rajasthan.gov.in' }] },
      { id: 'rj-hanumangarh', name: 'Hanumangarh', headquarters: 'Hanumangarh', cities: [{ id: 'hanumangarh', name: 'Hanumangarh', type: 'Municipal Council', lat: 29.5800, lng: 74.3200, boundary: { minLat: 29.5, maxLat: 29.66, minLng: 74.24, maxLng: 74.4 }, municipalCorporation: 'Hanumangarh Municipal Council', helplinePhone: '01552-260001', officialPortalUrl: 'https://hanumangarh.rajasthan.gov.in' }] },
      {
        id: 'rj-jaipur',
        name: 'Jaipur',
        headquarters: 'Jaipur',
        alternateNames: 'Pink City, Paris of India',
        cities: [
          {
            id: 'jaipur',
            name: 'Jaipur',
            type: 'Municipal Corporation',
            lat: 26.9124,
            lng: 75.7873,
            boundary: { minLat: 26.8, maxLat: 27.02, minLng: 75.68, maxLng: 75.92 },
            municipalCorporation: 'Jaipur Municipal Corporation (Heritage & Greater)',
            helplinePhone: '0141-2742823',
            officialPortalUrl: 'https://jaipurmc.org',
            populationDesc: '4.1 Million Citizens • 250 Wards (Heritage + Greater) • State Capital'
          }
        ]
      },
      { id: 'rj-jaipur-rural', name: 'Jaipur Rural', headquarters: 'Jaipur', cities: [{ id: 'kotputli', name: 'Kotputli', type: 'Municipal Council', lat: 27.7000, lng: 76.2000, boundary: { minLat: 27.63, maxLat: 27.77, minLng: 76.13, maxLng: 76.27 }, municipalCorporation: 'Kotputli Municipal Council', helplinePhone: '01421-222001', officialPortalUrl: 'https://jaipurrural.rajasthan.gov.in' }] },
      { id: 'rj-jaisalmer', name: 'Jaisalmer', headquarters: 'Jaisalmer', alternateNames: 'Golden City', cities: [{ id: 'jaisalmer', name: 'Jaisalmer', type: 'Municipal Council', lat: 26.9157, lng: 70.9083, boundary: { minLat: 26.85, maxLat: 26.98, minLng: 70.84, maxLng: 70.98 }, municipalCorporation: 'Jaisalmer Municipal Council', helplinePhone: '02992-252001', officialPortalUrl: 'https://jaisalmer.rajasthan.gov.in' }] },
      { id: 'rj-jalore', name: 'Jalore', headquarters: 'Jalore', alternateNames: 'Granite City', cities: [{ id: 'jalore', name: 'Jalore', type: 'Municipal Council', lat: 25.3500, lng: 72.6200, boundary: { minLat: 25.28, maxLat: 25.42, minLng: 72.55, maxLng: 72.69 }, municipalCorporation: 'Jalore Municipal Council', helplinePhone: '02973-222001', officialPortalUrl: 'https://jalore.rajasthan.gov.in' }] },
      { id: 'rj-jhalawar', name: 'Jhalawar', headquarters: 'Jhalawar', cities: [{ id: 'jhalawar', name: 'Jhalawar', type: 'Municipal Council', lat: 24.6000, lng: 76.1600, boundary: { minLat: 24.53, maxLat: 24.67, minLng: 76.09, maxLng: 76.23 }, municipalCorporation: 'Jhalawar Municipal Council', helplinePhone: '07432-232001', officialPortalUrl: 'https://jhalawar.rajasthan.gov.in' }] },
      { id: 'rj-jhunjhunu', name: 'Jhunjhunu', headquarters: 'Jhunjhunu', cities: [{ id: 'jhunjhunu', name: 'Jhunjhunu', type: 'Municipal Council', lat: 28.1300, lng: 75.4000, boundary: { minLat: 28.06, maxLat: 28.2, minLng: 75.33, maxLng: 75.47 }, municipalCorporation: 'Jhunjhunu Municipal Council', helplinePhone: '01592-232001', officialPortalUrl: 'https://jhunjhunu.rajasthan.gov.in' }] },
      { id: 'rj-jodhpur', name: 'Jodhpur', headquarters: 'Jodhpur', alternateNames: 'Blue City, Sun City', cities: [{ id: 'jodhpur', name: 'Jodhpur', type: 'Municipal Corporation', lat: 26.2389, lng: 73.0243, boundary: { minLat: 26.14, maxLat: 26.34, minLng: 72.92, maxLng: 73.12 }, municipalCorporation: 'Jodhpur Municipal Corporation (North & South)', helplinePhone: '0291-2651499', officialPortalUrl: 'https://jodhpurmc.org', populationDesc: '1.5 Million Citizens • 160 Wards' }] },
      { id: 'rj-jodhpur-rural', name: 'Jodhpur Rural', headquarters: 'Jodhpur', cities: [{ id: 'piparcity', name: 'Pipar City', type: 'Municipality', lat: 26.3800, lng: 73.5300, boundary: { minLat: 26.31, maxLat: 26.45, minLng: 73.46, maxLng: 73.6 }, municipalCorporation: 'Pipar City Municipality', helplinePhone: '02930-222001', officialPortalUrl: 'https://jodhpurrural.rajasthan.gov.in' }] },
      { id: 'rj-karauli', name: 'Karauli', headquarters: 'Karauli', cities: [{ id: 'karauli', name: 'Karauli', type: 'Municipal Council', lat: 26.5000, lng: 77.0200, boundary: { minLat: 26.43, maxLat: 26.57, minLng: 76.95, maxLng: 77.09 }, municipalCorporation: 'Karauli Municipal Council', helplinePhone: '07464-220001', officialPortalUrl: 'https://karauli.rajasthan.gov.in' }] },
      { id: 'rj-kekri', name: 'Kekri', headquarters: 'Kekri', cities: [{ id: 'kekri', name: 'Kekri', type: 'Municipal Council', lat: 25.9700, lng: 75.1500, boundary: { minLat: 25.9, maxLat: 26.04, minLng: 75.08, maxLng: 75.22 }, municipalCorporation: 'Kekri Municipality', helplinePhone: '01467-220001', officialPortalUrl: 'https://kekri.rajasthan.gov.in' }] },
      { id: 'rj-khairthal-tijara', name: 'Khairthal-Tijara', headquarters: 'Khairthal', cities: [{ id: 'khairthal', name: 'Khairthal', type: 'Municipal Council', lat: 27.9300, lng: 76.6500, boundary: { minLat: 27.86, maxLat: 28.0, minLng: 76.58, maxLng: 76.72 }, municipalCorporation: 'Khairthal Municipality', helplinePhone: '01460-222001', officialPortalUrl: 'https://khairthal.rajasthan.gov.in' }] },
      { id: 'rj-kota', name: 'Kota', headquarters: 'Kota', alternateNames: 'Coaching Capital of India', cities: [{ id: 'kota', name: 'Kota', type: 'Municipal Corporation', lat: 25.2138, lng: 75.8648, boundary: { minLat: 25.12, maxLat: 25.3, minLng: 75.76, maxLng: 75.96 }, municipalCorporation: 'Kota Municipal Corporation (North & South)', helplinePhone: '0744-2500001', officialPortalUrl: 'https://kotamc.org', populationDesc: '1.2 Million Citizens • 150 Wards' }] },
      { id: 'rj-kotputli-behror', name: 'Kotputli-Behror', headquarters: 'Kotputli', cities: [{ id: 'behror', name: 'Behror', type: 'Municipal Council', lat: 27.8800, lng: 76.2800, boundary: { minLat: 27.81, maxLat: 27.95, minLng: 76.21, maxLng: 76.35 }, municipalCorporation: 'Behror Municipality', helplinePhone: '01494-222001', officialPortalUrl: 'https://kotputli-behror.rajasthan.gov.in' }] },
      { id: 'rj-nagaur', name: 'Nagaur', headquarters: 'Nagaur', cities: [{ id: 'nagaur', name: 'Nagaur', type: 'Municipal Council', lat: 27.2000, lng: 73.7400, boundary: { minLat: 27.12, maxLat: 27.28, minLng: 73.66, maxLng: 73.82 }, municipalCorporation: 'Nagaur Municipal Council', helplinePhone: '01582-240001', officialPortalUrl: 'https://nagaur.rajasthan.gov.in' }] },
      { id: 'rj-neem-ka-thana', name: 'Neem Ka Thana', headquarters: 'Neem Ka Thana', cities: [{ id: 'neem-ka-thana', name: 'Neem Ka Thana', type: 'Municipal Council', lat: 27.7400, lng: 75.7800, boundary: { minLat: 27.67, maxLat: 27.81, minLng: 75.71, maxLng: 75.85 }, municipalCorporation: 'Neem Ka Thana Municipality', helplinePhone: '01574-230001', officialPortalUrl: 'https://neemkathana.rajasthan.gov.in' }] },
      { id: 'rj-pali', name: 'Pali', headquarters: 'Pali', cities: [{ id: 'pali', name: 'Pali', type: 'Municipal Corporation', lat: 25.7700, lng: 73.3300, boundary: { minLat: 25.7, maxLat: 25.84, minLng: 73.25, maxLng: 73.41 }, municipalCorporation: 'Pali Municipal Corporation', helplinePhone: '02932-222001', officialPortalUrl: 'https://pali.rajasthan.gov.in' }] },
      { id: 'rj-phalodi', name: 'Phalodi', headquarters: 'Phalodi', alternateNames: 'Salt City', cities: [{ id: 'phalodi', name: 'Phalodi', type: 'Municipal Council', lat: 27.1300, lng: 72.3600, boundary: { minLat: 27.06, maxLat: 27.2, minLng: 72.29, maxLng: 72.43 }, municipalCorporation: 'Phalodi Municipality', helplinePhone: '02925-222001', officialPortalUrl: 'https://phalodi.rajasthan.gov.in' }] },
      { id: 'rj-pratapgarh', name: 'Pratapgarh', headquarters: 'Pratapgarh', cities: [{ id: 'pratapgarh-rj', name: 'Pratapgarh', type: 'Municipal Council', lat: 24.0300, lng: 74.7800, boundary: { minLat: 23.96, maxLat: 24.1, minLng: 74.71, maxLng: 74.85 }, municipalCorporation: 'Pratapgarh Municipal Council', helplinePhone: '01478-222001', officialPortalUrl: 'https://pratapgarh.rajasthan.gov.in' }] },
      { id: 'rj-rajsamand', name: 'Rajsamand', headquarters: 'Rajsamand', cities: [{ id: 'rajsamand', name: 'Rajsamand', type: 'Municipal Council', lat: 25.0700, lng: 73.8800, boundary: { minLat: 25.0, maxLat: 25.14, minLng: 73.81, maxLng: 73.95 }, municipalCorporation: 'Rajsamand Municipal Council', helplinePhone: '02952-222001', officialPortalUrl: 'https://rajsamand.rajasthan.gov.in' }] },
      { id: 'rj-salumbar', name: 'Salumbar', headquarters: 'Salumbar', cities: [{ id: 'salumbar', name: 'Salumbar', type: 'Municipal Council', lat: 24.1300, lng: 74.0500, boundary: { minLat: 24.06, maxLat: 24.2, minLng: 73.98, maxLng: 74.12 }, municipalCorporation: 'Salumbar Municipality', helplinePhone: '02944-222001', officialPortalUrl: 'https://salumbar.rajasthan.gov.in' }] },
      { id: 'rj-sanchore', name: 'Sanchore', headquarters: 'Sanchore', cities: [{ id: 'sanchore', name: 'Sanchore', type: 'Municipal Council', lat: 24.7500, lng: 71.7700, boundary: { minLat: 24.68, maxLat: 24.82, minLng: 71.7, maxLng: 71.84 }, municipalCorporation: 'Sanchore Municipality', helplinePhone: '02979-222001', officialPortalUrl: 'https://sanchore.rajasthan.gov.in' }] },
      { id: 'rj-sawai-madhopur', name: 'Sawai Madhopur', headquarters: 'Sawai Madhopur', cities: [{ id: 'sawai-madhopur', name: 'Sawai Madhopur', type: 'Municipal Council', lat: 26.0000, lng: 76.3500, boundary: { minLat: 25.93, maxLat: 26.07, minLng: 76.28, maxLng: 76.42 }, municipalCorporation: 'Sawai Madhopur Municipal Council', helplinePhone: '07462-220001', officialPortalUrl: 'https://sawaimadhopur.rajasthan.gov.in' }] },
      { id: 'rj-shahpura', name: 'Shahpura', headquarters: 'Shahpura', cities: [{ id: 'shahpura', name: 'Shahpura', type: 'Municipal Council', lat: 25.6300, lng: 74.9300, boundary: { minLat: 25.56, maxLat: 25.7, minLng: 74.86, maxLng: 75.0 }, municipalCorporation: 'Shahpura Municipality', helplinePhone: '01484-222001', officialPortalUrl: 'https://shahpura.rajasthan.gov.in' }] },
      { id: 'rj-sikar', name: 'Sikar', headquarters: 'Sikar', cities: [{ id: 'sikar', name: 'Sikar', type: 'Municipal Council', lat: 27.6167, lng: 75.1500, boundary: { minLat: 27.54, maxLat: 27.69, minLng: 75.07, maxLng: 75.23 }, municipalCorporation: 'Sikar Municipal Council', helplinePhone: '01572-252001', officialPortalUrl: 'https://sikar.rajasthan.gov.in' }] },
      { id: 'rj-sirohi', name: 'Sirohi', headquarters: 'Sirohi', cities: [{ id: 'sirohi', name: 'Sirohi', type: 'Municipal Council', lat: 24.8800, lng: 72.8600, boundary: { minLat: 24.81, maxLat: 24.95, minLng: 72.79, maxLng: 72.93 }, municipalCorporation: 'Sirohi Municipal Council', helplinePhone: '02972-222001', officialPortalUrl: 'https://sirohi.rajasthan.gov.in' }] },
      { id: 'rj-sri-ganganagar', name: 'Sri Ganganagar', headquarters: 'Sri Ganganagar', alternateNames: 'Ganganagar', cities: [{ id: 'sri-ganganagar', name: 'Sri Ganganagar', type: 'Municipal Council', lat: 29.9200, lng: 73.8800, boundary: { minLat: 29.84, maxLat: 30.0, minLng: 73.8, maxLng: 73.96 }, municipalCorporation: 'Sri Ganganagar Municipal Council', helplinePhone: '0154-2440001', officialPortalUrl: 'https://sriganganagar.rajasthan.gov.in' }] },
      { id: 'rj-tonk', name: 'Tonk', headquarters: 'Tonk', cities: [{ id: 'tonk', name: 'Tonk', type: 'Municipal Council', lat: 26.1700, lng: 75.7900, boundary: { minLat: 26.1, maxLat: 26.24, minLng: 75.72, maxLng: 75.86 }, municipalCorporation: 'Tonk Municipal Council', helplinePhone: '01432-244001', officialPortalUrl: 'https://tonk.rajasthan.gov.in' }] },
      { id: 'rj-udaipur', name: 'Udaipur', headquarters: 'Udaipur', alternateNames: 'City of Lakes, Venice of the East', cities: [{ id: 'udaipur', name: 'Udaipur', type: 'Municipal Corporation', lat: 24.5854, lng: 73.7125, boundary: { minLat: 24.5, maxLat: 24.68, minLng: 73.62, maxLng: 73.8 }, municipalCorporation: 'Udaipur Municipal Corporation (UMC)', helplinePhone: '0294-2421255', officialPortalUrl: 'https://udaipurmc.org', populationDesc: '7.5 Lakh Citizens • 70 Wards' }] }
    ]
  },

  // 9. Uttarakhand (13 districts)
  {
    id: 'uttarakhand',
    name: 'Uttarakhand',
    code: 'UK',
    type: 'State',
    alternateNames: 'Uttaranchal, UK, Devbhoomi Uttarakhand',
    districts: [
      { id: 'uk-almora', name: 'Almora', headquarters: 'Almora', cities: [{ id: 'almora', name: 'Almora', type: 'Municipal Council', lat: 29.6200, lng: 79.6700, boundary: { minLat: 29.55, maxLat: 29.69, minLng: 79.6, maxLng: 79.74 }, municipalCorporation: 'Almora Municipal Council', helplinePhone: '05962-230001', officialPortalUrl: 'https://almora.nic.in' }] },
      { id: 'uk-bageshwar', name: 'Bageshwar', headquarters: 'Bageshwar', cities: [{ id: 'bageshwar', name: 'Bageshwar', type: 'Municipal Council', lat: 29.8500, lng: 79.7700, boundary: { minLat: 29.78, maxLat: 29.92, minLng: 79.7, maxLng: 79.84 }, municipalCorporation: 'Bageshwar Municipal Council', helplinePhone: '05963-220001', officialPortalUrl: 'https://bageshwar.nic.in' }] },
      { id: 'uk-chamoli', name: 'Chamoli', headquarters: 'Gopeshwar', cities: [{ id: 'gopeshwar', name: 'Gopeshwar', type: 'Municipal Council', lat: 30.4000, lng: 79.3300, boundary: { minLat: 30.33, maxLat: 30.47, minLng: 79.26, maxLng: 79.4 }, municipalCorporation: 'Gopeshwar Municipal Council', helplinePhone: '01372-252001', officialPortalUrl: 'https://chamoli.gov.in' }] },
      { id: 'uk-champawat', name: 'Champawat', headquarters: 'Champawat', cities: [{ id: 'champawat', name: 'Champawat', type: 'Nagar Panchayat', lat: 29.3300, lng: 80.1000, boundary: { minLat: 29.26, maxLat: 29.4, minLng: 80.03, maxLng: 80.17 }, municipalCorporation: 'Champawat Nagar Panchayat', helplinePhone: '05961-222001', officialPortalUrl: 'https://champawat.gov.in' }] },
      {
        id: 'uk-dehradun',
        name: 'Dehradun',
        headquarters: 'Dehradun',
        alternateNames: 'Doon, Winter Capital of Uttarakhand',
        cities: [
          {
            id: 'dehradun',
            name: 'Dehradun',
            type: 'Municipal Corporation',
            lat: 30.3165,
            lng: 78.0322,
            boundary: { minLat: 30.22, maxLat: 30.42, minLng: 77.94, maxLng: 78.14 },
            municipalCorporation: 'Dehradun Municipal Corporation (Nagar Nigam Dehradun)',
            helplinePhone: '0135-2653572 / 1800-180-4100',
            officialPortalUrl: 'https://nagarnigamdehradun.com',
            populationDesc: '1.1 Million Citizens • 100 Wards • State Capital'
          },
          {
            id: 'rishikesh',
            name: 'Rishikesh',
            type: 'Municipal Corporation',
            lat: 30.0869,
            lng: 78.2676,
            boundary: { minLat: 30.02, maxLat: 30.15, minLng: 78.2, maxLng: 78.33 },
            municipalCorporation: 'Rishikesh Nagar Nigam',
            helplinePhone: '0135-2430001',
            officialPortalUrl: 'https://rishikeshnagarnigam.com'
          }
        ]
      },
      { id: 'uk-haridwar', name: 'Haridwar', headquarters: 'Haridwar', alternateNames: 'Hardwar, Gateway of Gods', cities: [{ id: 'haridwar', name: 'Haridwar', type: 'Municipal Corporation', lat: 29.9457, lng: 78.1642, boundary: { minLat: 29.86, maxLat: 30.03, minLng: 78.08, maxLng: 78.25 }, municipalCorporation: 'Haridwar Nagar Nigam', helplinePhone: '01334-227001', officialPortalUrl: 'https://haridwarnagarnigam.com', populationDesc: '60 Wards' }] },
      { id: 'uk-nainital', name: 'Nainital', headquarters: 'Nainital', cities: [{ id: 'haldwani', name: 'Haldwani', type: 'Municipal Corporation', lat: 29.2183, lng: 79.5130, boundary: { minLat: 29.14, maxLat: 29.3, minLng: 79.44, maxLng: 79.58 }, municipalCorporation: 'Haldwani-Kathgodam Nagar Nigam', helplinePhone: '05946-222001', officialPortalUrl: 'https://nainital.gov.in' }] },
      { id: 'uk-pauri-garhwal', name: 'Pauri Garhwal', headquarters: 'Pauri', cities: [{ id: 'pauri', name: 'Pauri', type: 'Municipal Council', lat: 30.1500, lng: 78.7800, boundary: { minLat: 30.08, maxLat: 30.22, minLng: 78.71, maxLng: 78.85 }, municipalCorporation: 'Pauri Municipal Council', helplinePhone: '01368-222001', officialPortalUrl: 'https://pauri.nic.in' }] },
      { id: 'uk-pithoragarh', name: 'Pithoragarh', headquarters: 'Pithoragarh', cities: [{ id: 'pithoragarh', name: 'Pithoragarh', type: 'Municipal Council', lat: 29.5800, lng: 80.2200, boundary: { minLat: 29.51, maxLat: 29.65, minLng: 80.15, maxLng: 80.29 }, municipalCorporation: 'Pithoragarh Municipal Council', helplinePhone: '05964-225001', officialPortalUrl: 'https://pithoragarh.nic.in' }] },
      { id: 'uk-rudraprayag', name: 'Rudraprayag', headquarters: 'Rudraprayag', cities: [{ id: 'rudraprayag', name: 'Rudraprayag', type: 'Municipal Council', lat: 30.2800, lng: 78.9800, boundary: { minLat: 30.21, maxLat: 30.35, minLng: 78.91, maxLng: 79.05 }, municipalCorporation: 'Rudraprayag Municipal Council', helplinePhone: '01364-233001', officialPortalUrl: 'https://rudraprayag.nic.in' }] },
      { id: 'uk-tehri-garhwal', name: 'Tehri Garhwal', headquarters: 'New Tehri', cities: [{ id: 'new-tehri', name: 'New Tehri', type: 'Municipal Council', lat: 30.3800, lng: 78.4800, boundary: { minLat: 30.31, maxLat: 30.45, minLng: 78.41, maxLng: 78.55 }, municipalCorporation: 'New Tehri Municipal Council', helplinePhone: '01376-232001', officialPortalUrl: 'https://tehri.nic.in' }] },
      { id: 'uk-udham-singh-nagar', name: 'Udham Singh Nagar', headquarters: 'Rudrapur', cities: [{ id: 'rudrapur', name: 'Rudrapur', type: 'Municipal Corporation', lat: 28.9800, lng: 79.4000, boundary: { minLat: 28.9, maxLat: 29.06, minLng: 79.32, maxLng: 79.48 }, municipalCorporation: 'Rudrapur Nagar Nigam', helplinePhone: '05944-242001', officialPortalUrl: 'https://usnagar.nic.in' }] },
      { id: 'uk-uttarkashi', name: 'Uttarkashi', headquarters: 'Uttarkashi', cities: [{ id: 'uttarkashi', name: 'Uttarkashi', type: 'Municipal Council', lat: 30.7300, lng: 78.4500, boundary: { minLat: 30.66, maxLat: 30.8, minLng: 78.38, maxLng: 78.52 }, municipalCorporation: 'Uttarkashi Municipal Council', helplinePhone: '01374-222001', officialPortalUrl: 'https://uttarkashi.nic.in' }] }
    ]
  }
];
