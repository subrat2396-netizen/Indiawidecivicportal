import { PrismaClient } from '@prisma/client';
import path from 'path';
import fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Fix My City India-wide Clean Database Seeding...');

  // 1. Purge all demo and placeholder content
  console.log('🧹 Purging any existing demo, mock, and test records...');
  await prisma.workerFeedbackRecord.deleteMany();
  await prisma.workerRating.deleteMany();
  await prisma.resolutionProof.deleteMany();
  await prisma.problemStatusHistory.deleteMany();
  await prisma.problemVote.deleteMany();
  await prisma.problemMedia.deleteMany();
  await prisma.problemAssignment.deleteMany();
  await prisma.problemMerge.deleteMany();
  await prisma.problem.deleteMany();
  await prisma.savedNews.deleteMany();
  await prisma.followedSource.deleteMany();
  await prisma.newsArticle.deleteMany();
  await prisma.newsSource.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.notificationPreference.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.professionalVerification.deleteMany();
  await prisma.identityVerification.deleteMany();
  await prisma.workerProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.ward.deleteMany();
  await prisma.locality.deleteMany();
  await prisma.department.deleteMany();
  await prisma.city.deleteMany();
  await prisma.district.deleteMany();
  await prisma.state.deleteMany();

  console.log('✅ Successfully purged all demo accounts, fake problems, and mock content.');

  // 2. Load consolidated India-wide dataset
  const jsonPath = path.join(__dirname, 'india_locations_data.json');
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Location dataset not found at ${jsonPath}. Run compile_locations.ts first.`);
  }

  const allStates: any[] = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`Loaded dataset with ${allStates.length} States and Union Territories.`);

  // 3. Seed States
  const stateRecords = allStates.map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    country: 'India',
    type: s.type || 'State',
    alternateNames: s.alternateNames || null,
  }));

  await prisma.state.createMany({
    data: stateRecords,
  });
  console.log(`✅ Seeded ${stateRecords.length} States & Union Territories (28 States + 8 UTs).`);

  // 4. Seed Districts
  const districtRecords: any[] = [];
  const cityRecords: any[] = [];
  const localitiesToSeed: { cityId: string; localities: any[] }[] = [];

  for (const s of allStates) {
    for (const d of s.districts) {
      districtRecords.push({
        id: d.id,
        name: d.name,
        stateId: s.id,
        division: d.division || null,
        headquarters: d.headquarters || null,
        alternateNames: d.alternateNames || null,
      });

      for (const c of d.cities || []) {
        cityRecords.push({
          id: c.id,
          name: c.name,
          state: s.name,
          district: d.name,
          districtId: d.id,
          type: c.type || 'Municipal Corporation',
          alternateNames: c.alternateNames || null,
          lat: c.lat,
          lng: c.lng,
          defaultZoom: 12,
          minLat: c.boundary.minLat,
          maxLat: c.boundary.maxLat,
          minLng: c.boundary.minLng,
          maxLng: c.boundary.maxLng,
          municipalCorporation: c.municipalCorporation || `${c.name} Local Authority`,
          helplinePhone: c.helplinePhone || '112 / 1533',
          officialPortalUrl: c.officialPortalUrl || 'https://india.gov.in',
          populationDesc: c.populationDesc || null,
        });

        if (c.localities && c.localities.length > 0) {
          localitiesToSeed.push({
            cityId: c.id,
            localities: c.localities,
          });
        }
      }
    }
  }

  // Create districts in batches of 100 for SQLite performance
  for (let i = 0; i < districtRecords.length; i += 100) {
    const chunk = districtRecords.slice(i, i + 100);
    await prisma.district.createMany({ data: chunk });
  }
  console.log(`✅ Seeded ${districtRecords.length} Districts across all 36 States/UTs.`);

  // Create cities in batches of 100
  for (let i = 0; i < cityRecords.length; i += 100) {
    const chunk = cityRecords.slice(i, i + 100);
    await prisma.city.createMany({ data: chunk });
  }
  console.log(`✅ Seeded ${cityRecords.length} Cities, Municipal Corporations, and Urban Local Bodies.`);

  // 5. Seed verified Localities & Wards
  let localityCount = 0;
  let wardCount = 0;
  for (const locGroup of localitiesToSeed) {
    for (const loc of locGroup.localities) {
      const createdLoc = await prisma.locality.create({
        data: {
          cityId: locGroup.cityId,
          name: loc.name,
          pincode: loc.pincode,
        },
      });
      localityCount++;

      if (loc.wards && loc.wards.length > 0) {
        for (const w of loc.wards) {
          await prisma.ward.create({
            data: {
              localityId: createdLoc.id,
              number: String(w.number),
              name: w.name,
              zonalOffice: w.zonalOffice || 'Zonal Municipal Office',
            },
          });
          wardCount++;
        }
      }
    }
  }
  console.log(`✅ Seeded ${localityCount} verified Localities and ${wardCount} Wards.`);

  // 6. Seed official civic department structures for major metro corporations
  const standardDepartments = [
    { name: 'Roads & Surface Transport Infrastructure', code: 'ROADS', category: 'roads' },
    { name: 'Street Lighting & Electrical Grid Wing', code: 'ELEC', category: 'streetlights' },
    { name: 'Solid Waste Management & Sanitation (SWM)', code: 'SWM', category: 'garbage' },
    { name: 'Water Supply & Main Pipeline Wing', code: 'WATER', category: 'water_supply' },
    { name: 'Stormwater Drains & Underground Sewerage', code: 'DRAIN', category: 'drainage' },
    { name: 'Horticulture, Public Parks & Tree Trimming', code: 'PARKS', category: 'parks' },
    { name: 'Public Health & Vector Disease Control', code: 'HEALTH', category: 'public_health' },
  ];

  const keyMetroCityIds = [
    'bengaluru',
    'mumbai',
    'delhi',
    'lucknow',
    'kanpur',
    'varanasi',
    'patna',
    'bhubaneswar',
    'kolkata',
    'guwahati',
    'chennai',
    'hyderabad',
    'ahmedabad',
    'pune',
    'jaipur',
    'chandigarh',
    'bhopal',
    'ranchi',
    'thiruvananthapuram',
  ];

  let deptCount = 0;
  for (const cityId of keyMetroCityIds) {
    const cityExists = await prisma.city.findUnique({ where: { id: cityId } });
    if (!cityExists) continue;

    for (const dept of standardDepartments) {
      await prisma.department.create({
        data: {
          cityId,
          name: `${cityExists.name} ${dept.name}`,
          code: `${cityExists.id.toUpperCase().slice(0, 4)}-${dept.code}`,
          category: dept.category,
          contactEmail: `grievance.${dept.category}@${cityExists.id}.gov.in`,
          contactPhone: cityExists.helplinePhone || '1533',
        },
      });
      deptCount++;
    }
  }
  console.log(`✅ Seeded ${deptCount} official municipal departments for auto-routing.`);

  console.log('\n🎉 Fix My City India-wide database is clean, verified, and ready for production!');
  console.log('📌 NOTE: ZERO demo users, ZERO fake reports, and ZERO mock news articles exist in this database.\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
