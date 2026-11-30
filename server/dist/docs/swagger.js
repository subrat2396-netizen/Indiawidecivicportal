"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerSpec = void 0;
exports.swaggerSpec = {
    openapi: '3.0.0',
    info: {
        title: 'Fix My City — India-Wide Civic Problem Resolution API',
        version: '1.0.0',
        description: `
**Fix My City** is a production-oriented civic technology platform connecting Indian citizens, verified municipal field technicians, authorized departments, and civic authorities across municipalities.

### Key Capabilities:
- **Zero-Trust Role-Based Access Control**: Strict segregation between Citizens, Field Workers, Department Officers, and Administrators.
- **Geographic Boundary Enforcement**: Reports are validated against municipal corporation boundary limits.
- **Proximity & Semantic Duplicate Detection**: Real-time Haversine proximity scoring to prevent duplicate reports.
- **Tamper-Evident Audit Logging**: Complete immutable records of municipal decisions, work orders, and accreditation approvals.
- **Transparent Citizen Accountability**: Double-vote prevention, reopening requests, and citizen quality ratings.
    `,
        contact: {
            name: 'Fix My City Technical Support & Civic Operations',
            email: 'tech-support@fixmycity.gov.in',
        },
    },
    servers: [
        {
            url: 'http://localhost:5000/api/v1',
            description: 'Local Development Server',
        },
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Enter your Bearer JWT token obtained from /auth/login or /auth/register',
            },
        },
        schemas: {
            StandardResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true },
                    message: { type: 'string', example: 'Operation completed successfully' },
                    data: { type: 'object' },
                },
            },
            Problem: {
                type: 'object',
                properties: {
                    id: { type: 'string' },
                    ticketNumber: { type: 'string', example: 'FMC-BLR-2026-0001' },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    category: { type: 'string' },
                    severity: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
                    status: { type: 'string', enum: ['submitted', 'under_review', 'verified', 'assigned', 'in_progress', 'resolved', 'closed', 'rejected', 'reopened'] },
                    upvotesCount: { type: 'integer' },
                    location: {
                        type: 'object',
                        properties: {
                            lat: { type: 'number' },
                            lng: { type: 'number' },
                            address: { type: 'string' },
                            locality: { type: 'string' },
                            ward: { type: 'string' },
                            city: { type: 'string' },
                        },
                    },
                },
            },
        },
    },
    paths: {
        '/auth/register': {
            post: {
                summary: 'Register new citizen or municipal worker account',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name', 'email', 'phone', 'password', 'state', 'district', 'city', 'termsAccepted'],
                                properties: {
                                    name: { type: 'string', example: 'Priya Sharma' },
                                    email: { type: 'string', example: 'priya@example.com' },
                                    phone: { type: 'string', example: '9876543210' },
                                    password: { type: 'string', example: 'Secret123!' },
                                    role: { type: 'string', example: 'citizen' },
                                    state: { type: 'string', example: 'Karnataka' },
                                    district: { type: 'string', example: 'Bengaluru Urban' },
                                    city: { type: 'string', example: 'Bengaluru' },
                                    locality: { type: 'string', example: 'Indiranagar' },
                                    ward: { type: 'string', example: 'Ward 82' },
                                    termsAccepted: { type: 'boolean', example: true },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Account registered successfully' },
                    409: { description: 'User already exists' },
                },
            },
        },
        '/auth/login': {
            post: {
                summary: 'Authenticate user with email/phone and password',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['emailOrPhone', 'password'],
                                properties: {
                                    emailOrPhone: { type: 'string', example: 'citizen@fixmycity.in' },
                                    password: { type: 'string', example: 'Citizen@2026' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'JWT Token and user profile' },
                    401: { description: 'Invalid credentials' },
                },
            },
        },
        '/cities': {
            get: {
                summary: 'List all registered Indian cities and municipal jurisdictions',
                tags: ['Municipal Jurisdictions'],
                responses: { 200: { description: 'List of cities with boundaries and wards' } },
            },
        },
        '/cities/validate-location': {
            post: {
                summary: 'Validate whether GPS coordinates fall within municipal boundaries',
                tags: ['Municipal Jurisdictions'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['cityId', 'lat', 'lng'],
                                properties: {
                                    cityId: { type: 'string', example: 'bengaluru' },
                                    lat: { type: 'number', example: 12.9716 },
                                    lng: { type: 'number', example: 77.5946 },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Boundary validation status and warning message' } },
            },
        },
        '/problems': {
            get: {
                summary: 'List civic reports with filtering, search, and radius queries',
                tags: ['Problems & Grievances'],
                parameters: [
                    { name: 'cityId', in: 'query', schema: { type: 'string' } },
                    { name: 'category', in: 'query', schema: { type: 'string' } },
                    { name: 'status', in: 'query', schema: { type: 'string' } },
                    { name: 'lat', in: 'query', schema: { type: 'number' } },
                    { name: 'lng', in: 'query', schema: { type: 'number' } },
                    { name: 'radiusMeters', in: 'query', schema: { type: 'number', example: 5000 } },
                ],
                responses: { 200: { description: 'Matching civic reports' } },
            },
            post: {
                summary: 'Submit a new civic problem report',
                tags: ['Problems & Grievances'],
                security: [{ BearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['title', 'description', 'category', 'lat', 'lng', 'address', 'locality', 'ward', 'cityId'],
                                properties: {
                                    title: { type: 'string', example: 'Dangerous open pothole on 100 Feet Road' },
                                    description: { type: 'string', example: 'Large deep crater causing two-wheelers to skid.' },
                                    category: { type: 'string', example: 'roads' },
                                    severity: { type: 'string', example: 'high' },
                                    lat: { type: 'number', example: 12.9716 },
                                    lng: { type: 'number', example: 77.5946 },
                                    address: { type: 'string', example: 'Near 12th Main Junction, Indiranagar' },
                                    locality: { type: 'string', example: 'Indiranagar' },
                                    ward: { type: 'string', example: 'Ward 82' },
                                    cityId: { type: 'string', example: 'bengaluru' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Report registered with unique ticket number' },
                    400: { description: 'Boundary check failure or invalid payload' },
                },
            },
        },
        '/problems/check-duplicates': {
            post: {
                summary: 'Detect potential duplicate civic issues nearby using Haversine distance and keyword scoring',
                tags: ['Problems & Grievances'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['category', 'lat', 'lng'],
                                properties: {
                                    category: { type: 'string', example: 'roads' },
                                    lat: { type: 'number', example: 12.9716 },
                                    lng: { type: 'number', example: 77.5946 },
                                    title: { type: 'string', example: 'Pothole on 100 Feet Road' },
                                    cityId: { type: 'string', example: 'bengaluru' },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: 'Ranked list of similar reports' } },
            },
        },
        '/problems/{id}/upvote': {
            post: {
                summary: 'Toggle public support upvote for a report (Prevents double counting)',
                tags: ['Problems & Grievances'],
                security: [{ BearerAuth: [] }],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { 200: { description: 'New upvote count and user upvote status' } },
            },
        },
        '/officer/triage': {
            get: {
                summary: 'Fetch grievance triage queue for municipal officers',
                tags: ['Municipal Administration'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'List of reports awaiting verification' } },
            },
        },
        '/admin/accreditations': {
            get: {
                summary: 'List pending worker trade certifications and ID credentials',
                tags: ['Municipal Administration'],
                security: [{ BearerAuth: [] }],
                responses: { 200: { description: 'List of pending worker profiles' } },
            },
        },
        '/analytics/{cityId}': {
            get: {
                summary: 'Retrieve city-level resolution metrics, category breakdowns, and ward performance',
                tags: ['Analytics & Transparency'],
                parameters: [{ name: 'cityId', in: 'path', required: true, schema: { type: 'string', example: 'bengaluru' } }],
                responses: { 200: { description: 'City resolution statistics' } },
            },
        },
    },
};
