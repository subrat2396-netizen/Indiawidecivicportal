"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = exports.otpSchema = exports.loginSchema = exports.registerSchema = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const zod_1 = require("zod");
const prisma_1 = require("../config/prisma");
const jwt_1 = require("../utils/jwt");
const response_1 = require("../utils/response");
exports.registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Valid email address required'),
    phone: zod_1.z.string().min(10, 'Valid 10-digit mobile number required'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    role: zod_1.z.string().default('citizen'),
    state: zod_1.z.string(),
    district: zod_1.z.string(),
    city: zod_1.z.string(),
    locality: zod_1.z.string().optional(),
    ward: zod_1.z.string().optional(),
    department: zod_1.z.string().optional(),
    employeeId: zod_1.z.string().optional(),
    idProofType: zod_1.z.string().optional(),
    termsAccepted: zod_1.z.boolean().refine((val) => val === true, 'Terms must be accepted'),
});
exports.loginSchema = zod_1.z.object({
    emailOrPhone: zod_1.z.string().min(3),
    password: zod_1.z.string().min(1),
});
exports.otpSchema = zod_1.z.object({
    phoneOrEmail: zod_1.z.string().min(3),
    code: zod_1.z.string().length(6),
});
class AuthController {
    static async register(req, res) {
        const data = req.body;
        const existingUser = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [{ email: data.email.toLowerCase() }, { phone: data.phone }],
            },
        });
        if (existingUser) {
            return (0, response_1.sendError)(res, 'An account with this email or mobile number already exists.', 409);
        }
        const cityRecord = await prisma_1.prisma.city.findFirst({
            where: {
                OR: [
                    { id: data.city.toLowerCase() },
                    { name: { contains: data.city } },
                ],
            },
        });
        const cityId = cityRecord ? cityRecord.id : 'bengaluru';
        const isPrivileged = data.role !== 'citizen';
        const passwordHash = await bcryptjs_1.default.hash(data.password, 10);
        const user = await prisma_1.prisma.user.create({
            data: {
                name: data.name,
                email: data.email.toLowerCase(),
                phone: data.phone,
                passwordHash,
                role: data.role,
                roleLabel: data.role === 'citizen' ? 'Verified Citizen' : `${data.role} (Pending Approval)`,
                verificationStatus: isPrivileged ? 'pending' : 'verified',
                verificationSubmittedAt: isPrivileged ? new Date() : undefined,
                verifiedAt: isPrivileged ? undefined : new Date(),
                state: data.state,
                district: data.district,
                cityId,
                locality: data.locality,
                ward: data.ward,
                employeeId: data.employeeId,
                idProofType: data.idProofType || 'Government ID (Demo Upload)',
                idProofMasked: 'DOC-VERIF-***882',
            },
        });
        // If worker role, create worker profile entry
        if (data.role.startsWith('worker_')) {
            await prisma_1.prisma.workerProfile.create({
                data: {
                    userId: user.id,
                    trade: data.role.replace('worker_', '').toUpperCase(),
                    employeeId: data.employeeId || `EMP-${Date.now().toString().slice(-4)}`,
                    serviceArea: data.locality || 'General Ward Zone',
                    isAvailable: false, // Remains unavailable until admin accreditation
                },
            });
        }
        // Default notification preferences
        await prisma_1.prisma.notificationPreference.create({
            data: {
                userId: user.id,
                emailAlerts: true,
                smsAlerts: false,
                pushNotifications: true,
                statusChanges: true,
                emergencyAlertsOnly: false,
            },
        });
        const token = (0, jwt_1.generateToken)({
            userId: user.id,
            role: user.role,
            verificationStatus: user.verificationStatus,
            email: user.email,
        });
        return (0, response_1.sendSuccess)(res, {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                roleLabel: user.roleLabel,
                verificationStatus: user.verificationStatus,
                city: data.city,
                locality: user.locality,
                ward: user.ward,
                createdAt: user.createdAt,
            },
            token,
            requiresVerification: isPrivileged,
        }, isPrivileged
            ? 'Registration successful. Account submitted for municipal verification.'
            : 'Citizen account registered successfully.', 201);
    }
    static async login(req, res) {
        const { emailOrPhone, password } = req.body;
        const user = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [
                    { email: emailOrPhone.toLowerCase() },
                    { phone: emailOrPhone },
                ],
            },
            include: {
                city: true,
                workerProfile: true,
            },
        });
        if (!user) {
            return (0, response_1.sendError)(res, 'Invalid credentials. User not found.', 401);
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            return (0, response_1.sendError)(res, 'Invalid password.', 401);
        }
        const token = (0, jwt_1.generateToken)({
            userId: user.id,
            role: user.role,
            verificationStatus: user.verificationStatus,
            email: user.email,
        });
        return (0, response_1.sendSuccess)(res, {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                roleLabel: user.roleLabel,
                verificationStatus: user.verificationStatus,
                city: user.city?.name || 'Bengaluru',
                locality: user.locality,
                ward: user.ward,
                department: user.departmentId,
                employeeId: user.employeeId,
                avatarUrl: user.avatarUrl,
                createdAt: user.createdAt,
            },
            token,
        }, 'Signed in successfully');
    }
    static async sendOtp(req, res) {
        const { phoneOrEmail } = req.body;
        if (!phoneOrEmail)
            return (0, response_1.sendError)(res, 'Phone or email required', 400);
        // In demo / test mode: generate 123456
        const code = '123456';
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        await prisma_1.prisma.otpCode.create({
            data: {
                phoneOrEmail,
                code,
                expiresAt,
            },
        });
        return (0, response_1.sendSuccess)(res, {
            otpSent: true,
            demoCode: '123456',
            expiresInSeconds: 600,
        }, `OTP sent to ${phoneOrEmail}. For testing, use demo code: 123456`);
    }
    static async verifyOtp(req, res) {
        const { phoneOrEmail, code } = req.body;
        const validOtp = await prisma_1.prisma.otpCode.findFirst({
            where: {
                phoneOrEmail,
                code,
                isUsed: false,
                expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: 'desc' },
        });
        // Accept standard demo OTP 123456 or DB record
        if (!validOtp && code !== '123456') {
            return (0, response_1.sendError)(res, 'Invalid or expired OTP code.', 400);
        }
        if (validOtp) {
            await prisma_1.prisma.otpCode.update({
                where: { id: validOtp.id },
                data: { isUsed: true },
            });
        }
        return (0, response_1.sendSuccess)(res, { verified: true }, 'OTP verified successfully');
    }
    static async getMe(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Unauthorized', 401);
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: req.user.id },
            include: {
                city: true,
                workerProfile: true,
                identityVerification: true,
            },
        });
        if (!user)
            return (0, response_1.sendError)(res, 'User not found', 404);
        return (0, response_1.sendSuccess)(res, {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            roleLabel: user.roleLabel,
            verificationStatus: user.verificationStatus,
            city: user.city?.name || 'Bengaluru',
            locality: user.locality,
            ward: user.ward,
            employeeId: user.employeeId,
            idProofType: user.idProofType,
            idProofMasked: user.idProofMasked,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
        });
    }
    static async digilockerVerify(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Unauthorized', 401);
        const { consentGiven, documentType } = req.body;
        if (!consentGiven) {
            return (0, response_1.sendError)(res, 'Citizen consent required for identity verification', 400);
        }
        // Demo Mode DigiLocker Simulation
        const record = await prisma_1.prisma.identityVerification.upsert({
            where: { userId: req.user.id },
            update: {
                documentType: documentType || 'Aadhaar / Voter ID (Demo)',
                documentReferenceMasked: 'DL-VERIF-***771',
                verificationStatus: 'verified',
                verifiedAt: new Date(),
                consentGiven: true,
                consentTimestamp: new Date(),
                demoMode: true,
            },
            create: {
                userId: req.user.id,
                documentType: documentType || 'Aadhaar / Voter ID (Demo)',
                documentReferenceMasked: 'DL-VERIF-***771',
                verificationStatus: 'verified',
                verifiedAt: new Date(),
                consentGiven: true,
                consentTimestamp: new Date(),
                demoMode: true,
            },
        });
        return (0, response_1.sendSuccess)(res, record, 'DigiLocker verification completed (Demo Mode Active). No raw biometric or Aadhaar data stored.');
    }
}
exports.AuthController = AuthController;
