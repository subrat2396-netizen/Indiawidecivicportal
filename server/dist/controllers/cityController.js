"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CityController = void 0;
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
const geo_1 = require("../utils/geo");
class CityController {
    static async getCities(_req, res) {
        const cities = await prisma_1.prisma.city.findMany({
            include: {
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
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async getCityById(req, res) {
        const { id } = req.params;
        const city = await prisma_1.prisma.city.findUnique({
            where: { id: id.toLowerCase() },
            include: {
                localities: {
                    include: { wards: true },
                },
            },
        });
        if (!city)
            return (0, response_1.sendError)(res, `City '${id}' not found in municipal records`, 404);
        return (0, response_1.sendSuccess)(res, {
            ...city,
            boundary: {
                minLat: city.minLat,
                maxLat: city.maxLat,
                minLng: city.minLng,
                maxLng: city.maxLng,
            },
        });
    }
    static async validateProblemLocation(req, res) {
        const { cityId, lat, lng } = req.body;
        if (!cityId || lat === undefined || lng === undefined) {
            return (0, response_1.sendError)(res, 'cityId, lat, and lng parameters required', 400);
        }
        const city = await prisma_1.prisma.city.findUnique({
            where: { id: cityId.toLowerCase() },
        });
        if (!city)
            return (0, response_1.sendError)(res, `City '${cityId}' not found`, 404);
        const isWithin = (0, geo_1.isCoordinateWithinBoundary)(lat, lng, {
            minLat: city.minLat,
            maxLat: city.maxLat,
            minLng: city.minLng,
            maxLng: city.maxLng,
        });
        if (!isWithin) {
            const distanceMeters = (0, geo_1.calculateDistanceMeters)(lat, lng, city.lat, city.lng);
            const approxKm = Math.round(distanceMeters / 1000);
            return (0, response_1.sendSuccess)(res, {
                isValid: false,
                distanceKmEstimated: approxKm,
                warningMessage: `The selected pin location appears to be ~${approxKm} km outside ${city.name} municipal limits. Reports can only be routed to ${city.municipalCorporation} within its boundary.`,
            });
        }
        return (0, response_1.sendSuccess)(res, {
            isValid: true,
            message: `Location successfully validated within ${city.name} municipal jurisdiction.`,
        });
    }
}
exports.CityController = CityController;
