import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';
import { isCoordinateWithinBoundary, calculateDistanceMeters } from '../utils/geo';

export class CityController {
  static async getStates(req: Request, res: Response) {
    try {
      const { country, type, search } = req.query;
      const where: any = {};

      if (country) {
        where.country = String(country).trim();
      }

      if (type) {
        where.type = String(type).trim();
      }

      if (search) {
        const term = String(search).trim();
        where.OR = [
          { name: { contains: term } },
          { code: { contains: term } },
          { alternateNames: { contains: term } },
        ];
      }

      const states = await prisma.state.findMany({
        where,
        include: {
          _count: {
            select: { districts: true },
          },
        },
        orderBy: { name: 'asc' },
      });

      return sendSuccess(
        res,
        states.map((s) => ({
          id: s.id,
          name: s.name,
          code: s.code,
          country: s.country,
          type: s.type,
          alternateNames: s.alternateNames,
          districtCount: s._count.districts,
        }))
      );
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch states', 500);
    }
  }

  static async getDistricts(req: Request, res: Response) {
    try {
      const { state, search } = req.query;
      const where: any = {};

      if (state) {
        const stateStr = String(state).trim().toLowerCase();
        where.OR = [
          { stateId: stateStr },
          { state: { id: stateStr } },
          { state: { code: stateStr.toUpperCase() } },
          { state: { name: { contains: String(state).trim() } } },
          { state: { alternateNames: { contains: String(state).trim() } } },
        ];
      }

      if (search) {
        const term = String(search).trim();
        const searchFilter = {
          OR: [
            { name: { contains: term } },
            { alternateNames: { contains: term } },
            { division: { contains: term } },
            { headquarters: { contains: term } },
            { cities: { some: { name: { contains: term } } } },
            { cities: { some: { alternateNames: { contains: term } } } },
          ],
        };
        where.AND = where.AND ? [...where.AND, searchFilter] : [searchFilter];
      }

      const districts = await prisma.district.findMany({
        where,
        include: {
          state: {
            select: { id: true, name: true, code: true, type: true, country: true },
          },
          cities: {
            select: {
              id: true,
              name: true,
              type: true,
              alternateNames: true,
              lat: true,
              lng: true,
              municipalCorporation: true,
              helplinePhone: true,
              officialPortalUrl: true,
              populationDesc: true,
            },
            orderBy: [
              { type: 'asc' },
              { name: 'asc' },
            ],
          },
        },
        orderBy: { name: 'asc' },
      });

      const formatted = districts.map((d) => ({
        id: d.id,
        name: d.name,
        division: d.division,
        headquarters: d.headquarters,
        alternateNames: d.alternateNames,
        stateId: d.stateId,
        stateName: d.state.name,
        stateCode: d.state.code,
        stateType: d.state.type,
        cityCount: d.cities.length,
        cities: d.cities,
      }));

      return sendSuccess(res, formatted);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch districts', 500);
    }
  }

  static async getCities(req: Request, res: Response) {
    try {
      const { state, district, type, search } = req.query;
      const where: any = {};

      if (state) {
        const stateStr = String(state).trim().toLowerCase();
        where.OR = [
          { state: { contains: String(state).trim() } },
          { districtRel: { stateId: stateStr } },
          { districtRel: { state: { code: stateStr.toUpperCase() } } },
          { districtRel: { state: { alternateNames: { contains: String(state).trim() } } } },
        ];
      }

      if (district) {
        const distStr = String(district).trim().toLowerCase();
        where.OR = [
          { districtId: distStr },
          { district: { contains: String(district).trim() } },
          { districtRel: { name: { contains: String(district).trim() } } },
          { districtRel: { alternateNames: { contains: String(district).trim() } } },
        ];
      }

      if (type) {
        where.type = String(type).trim();
      }

      if (search) {
        const term = String(search).trim();
        const searchFilter = {
          OR: [
            { name: { contains: term } },
            { alternateNames: { contains: term } },
            { district: { contains: term } },
            { municipalCorporation: { contains: term } },
            { districtRel: { alternateNames: { contains: term } } },
          ],
        };
        where.AND = where.AND ? [...where.AND, searchFilter] : [searchFilter];
      }

      const cities = await prisma.city.findMany({
        where,
        include: {
          districtRel: {
            select: {
              id: true,
              name: true,
              division: true,
              headquarters: true,
              alternateNames: true,
              state: {
                select: { id: true, name: true, code: true, type: true, country: true },
              },
            },
          },
          localities: {
            include: {
              wards: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      const formatted = cities.map((c) => ({
        id: c.id,
        name: c.name,
        state: c.state,
        district: c.district,
        districtId: c.districtId,
        type: c.type || 'Urban Local Body',
        alternateNames: c.alternateNames,
        lat: c.lat,
        lng: c.lng,
        defaultZoom: c.defaultZoom,
        boundary: {
          minLat: c.minLat,
          maxLat: c.maxLat,
          minLng: c.minLng,
          maxLng: c.maxLng,
        },
        municipalCorporation: c.municipalCorporation,
        helplinePhone: c.helplinePhone,
        officialPortalUrl: c.officialPortalUrl,
        populationDesc: c.populationDesc,
        districtInfo: c.districtRel
          ? {
              id: c.districtRel.id,
              name: c.districtRel.name,
              division: c.districtRel.division,
              headquarters: c.districtRel.headquarters,
              alternateNames: c.districtRel.alternateNames,
              stateName: c.districtRel.state?.name,
              stateCode: c.districtRel.state?.code,
              stateType: c.districtRel.state?.type,
            }
          : undefined,
        localities: c.localities.map((l) => ({
          id: l.id,
          name: l.name,
          pincode: l.pincode,
          wards: l.wards.map((w) => ({
            number: w.number,
            name: w.name,
            councilorName: w.councilorName,
            zonalOffice: w.zonalOffice,
          })),
        })),
      }));

      return sendSuccess(res, formatted);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch cities', 500);
    }
  }

  static async getCityById(req: Request, res: Response) {
    const { id } = req.params;
    const city = await prisma.city.findUnique({
      where: { id: id.toLowerCase() },
      include: {
        districtRel: {
          include: {
            state: true,
          },
        },
        localities: {
          include: { wards: true },
        },
      },
    });

    if (!city) return sendError(res, `City '${id}' not found in municipal records`, 404);

    return sendSuccess(res, {
      ...city,
      boundary: {
        minLat: city.minLat,
        maxLat: city.maxLat,
        minLng: city.minLng,
        maxLng: city.maxLng,
      },
    });
  }

  static async getLocalities(req: Request, res: Response) {
    const { id } = req.params;
    const city = await prisma.city.findUnique({
      where: { id: id.toLowerCase() },
      include: {
        localities: {
          include: { wards: true },
          orderBy: { name: 'asc' },
        },
      },
    });

    if (!city) return sendError(res, `City '${id}' not found`, 404);

    return sendSuccess(res, city.localities);
  }

  static async validateProblemLocation(req: Request, res: Response) {
    const { cityId, lat, lng } = req.body;
    if (!cityId || lat === undefined || lng === undefined) {
      return sendError(res, 'cityId, lat, and lng parameters required', 400);
    }

    const city = await prisma.city.findUnique({
      where: { id: cityId.toLowerCase() },
    });

    if (!city) return sendError(res, `City '${cityId}' not found`, 404);

    const isWithin = isCoordinateWithinBoundary(lat, lng, {
      minLat: city.minLat,
      maxLat: city.maxLat,
      minLng: city.minLng,
      maxLng: city.maxLng,
    });

    if (!isWithin) {
      const distanceMeters = calculateDistanceMeters(lat, lng, city.lat, city.lng);
      const approxKm = Math.round(distanceMeters / 1000);
      return sendSuccess(res, {
        isValid: false,
        distanceKmEstimated: approxKm,
        warningMessage: `The selected pin location appears to be ~${approxKm} km outside ${city.name} municipal limits. Reports can only be routed to ${city.municipalCorporation} within its boundary.`,
      });
    }

    return sendSuccess(res, {
      isValid: true,
      message: `Location successfully validated within ${city.name} municipal jurisdiction.`,
    });
  }
}
