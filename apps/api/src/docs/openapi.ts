const schema = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const jsonResponse = (description: string, name: string) => ({
	description,
	content: { "application/json": { schema: schema(name) } },
});
const requestBody = (name: string) => ({
	required: true,
	content: { "application/json": { schema: schema(name) } },
});
const failureResponses = {
	"403": jsonResponse("Untrusted origin or verification attempts exhausted.", "Error"),
	"429": {
		...jsonResponse("Rate limited. Wait before retrying.", "Error"),
		headers: {
			"Retry-After": {
				description: "Seconds to wait when supplied.",
				schema: { type: "integer", minimum: 0 },
			},
		},
	},
	"503": jsonResponse("Authentication is not configured or temporarily unavailable.", "Error"),
};

const preferenceProperties = {
	theme: { type: "string", enum: ["dark", "light", "system"] },
	unitSystem: { type: "string", enum: ["metric", "imperial"] },
	locale: {
		type: "string",
		minLength: 1,
		description:
			"A locale accepted by Intl.getCanonicalLocales. Validation does not imply translation support.",
	},
	timezone: {
		type: "string",
		minLength: 1,
		description:
			"A named time zone accepted by Intl.DateTimeFormat. Numeric offsets beginning with + or - are rejected.",
	},
} as const;
const explicitPreference = [
	{ required: ["theme"] },
	{ required: ["unitSystem"] },
	{ required: ["locale"] },
	{ required: ["timezone"] },
] as const;

/** Public API contract only. No environment values, identities or credentials are embedded. */
export const openApiDocument = {
	openapi: "3.1.0",
	info: {
		title: "AIVO API",
		version: "1.0.0",
		description:
			"Passwordless email OTP authentication and a minimal onboarding checkpoint. Try it out uses real endpoints: requesting a code sends an email when delivery is configured. Sign in in this browser to use cookie-protected operations. Documentation does not bypass authorization or resend limits.",
	},
	servers: [{ url: "/" }],
	tags: [
		{ name: "Health" },
		{ name: "Authentication" },
		{ name: "Onboarding" },
		{ name: "Preferences" },
	],
	paths: {
		"/api/preferences": {
			get: {
				tags: ["Preferences"],
				operationId: "getPreferences",
				summary: "Read explicitly saved application preferences",
				security: [{ cookieAuth: [] }],
				responses: {
					"200": jsonResponse(
						"Read section; no_data before the first explicit save.",
						"PreferencesSection",
					),
					"401": jsonResponse("Verified session required.", "Error"),
					...failureResponses,
				},
			},
			patch: {
				tags: ["Preferences"],
				operationId: "updatePreferences",
				summary: "Save explicit preferences with optimistic concurrency",
				description:
					"Only locale/theme/unitSystem/timezone are enabled. expectedVersion=0 creates the first record; later updates must use the returned version. No defaults or OS grants are created. Locale validation does not promise translation support. Unknown fields are rejected.",
				security: [{ cookieAuth: [] }],
				requestBody: requestBody("PreferencesUpdate"),
				responses: {
					"200": jsonResponse("Persisted preference read section.", "PreferencesSection"),
					"400": jsonResponse("Invalid or empty update.", "Error"),
					"401": jsonResponse("Verified session required.", "Error"),
					"409": jsonResponse(
						"VERSION_CONFLICT: refetch and review, no silent overwrite.",
						"Error",
					),
					...failureResponses,
				},
			},
		},
		"/api/health/profile": {
			get: {
				tags: ["Health"],
				operationId: "getHealthProfile",
				summary: "Read the authenticated user's Health Profile",
				security: [{ cookieAuth: [] }],
				responses: {
					"200": jsonResponse(
						"Profile read section; no_data before the first save.",
						"HealthProfileSection",
					),
					"401": jsonResponse("Verified session required.", "Error"),
					...failureResponses,
				},
			},
			patch: {
				tags: ["Health"],
				operationId: "updateHealthProfile",
				summary: "Save the authenticated user's Health Profile",
				description:
					"Saves explicit profile values with optimistic concurrency. No medical bounds, defaults, client user ID, weight, BMI or goal target are accepted.",
				security: [{ cookieAuth: [] }],
				requestBody: requestBody("HealthProfileUpdate"),
				responses: {
					"200": jsonResponse("Persisted Health Profile read section.", "HealthProfileSection"),
					"400": jsonResponse("Invalid profile update.", "Error"),
					"401": jsonResponse("Verified session required.", "Error"),
					"409": jsonResponse(
						"VERSION_CONFLICT: refetch and review, no silent overwrite.",
						"Error",
					),
					...failureResponses,
				},
			},
		},
		"/api/health/onboarding": {
			get: {
				tags: ["Health"],
				operationId: "getHealthOnboarding",
				summary: "Read health onboarding completion state",
				security: [{ cookieAuth: [] }],
				responses: {
					"200": jsonResponse("Health onboarding state.", "HealthOnboardingStatus"),
					"401": jsonResponse("Verified session required.", "Error"),
					...failureResponses,
				},
			},
		},
		"/api/health/onboarding/complete": {
			post: {
				tags: ["Health"],
				operationId: "completeHealthOnboarding",
				summary: "Complete health onboarding when approved eligibility passes",
				description:
					"Uses the authenticated user's saved Health Profile and reporting timezone. It does not modify auth onboarding or lock/delete the account.",
				security: [{ cookieAuth: [] }],
				responses: {
					"200": jsonResponse("Health onboarding completed.", "HealthOnboardingStatus"),
					"401": jsonResponse("Verified session required.", "Error"),
					"422": jsonResponse(
						"Profile, DOB, age or reporting timezone requires correction.",
						"Error",
					),
					...failureResponses,
				},
			},
		},
		"/api/health": {
			get: {
				tags: ["Health"],
				operationId: "getHealth",
				summary: "API health check",
				responses: { "200": jsonResponse("Service is responding.", "Health") },
			},
		},
		"/api/auth/email-otp/send-verification-otp": {
			post: {
				tags: ["Authentication"],
				operationId: "sendSignInCode",
				summary: "Send an email sign-in code",
				description:
					"Sends a six-digit code valid for five minutes. Only type=sign-in is enabled. Requests for the same email are limited to one per minute; additional IP-based limits apply. No code is returned in the response.",
				requestBody: requestBody("SendCodeRequest"),
				responses: {
					"200": jsonResponse("Email accepted for delivery.", "Success"),
					"400": jsonResponse("Invalid email or unsupported OTP type.", "Error"),
					...failureResponses,
				},
			},
		},
		"/api/auth/sign-in/email-otp": {
			post: {
				tags: ["Authentication"],
				operationId: "verifySignInCode",
				summary: "Verify a code and establish a session",
				description:
					"Creates a verified account on the first successful login. Codes are single-use; three wrong attempts invalidate the code. The browser receives an HttpOnly session cookie. Do not copy response tokens into logs or shared screenshots.",
				requestBody: requestBody("VerifyCodeRequest"),
				responses: {
					"200": {
						...jsonResponse("Authenticated; browser session cookie is set.", "SignInResponse"),
						headers: {
							"Set-Cookie": {
								description:
									"Browser-managed HttpOnly session cookie; Secure on HTTPS, SameSite=Lax.",
								schema: { type: "string" },
							},
						},
					},
					"400": jsonResponse("Invalid, consumed or expired code.", "Error"),
					...failureResponses,
				},
			},
		},
		"/api/auth/get-session": {
			get: {
				tags: ["Authentication"],
				operationId: "getProviderSession",
				summary: "Restore the provider session",
				description:
					"Better Auth session response, or JSON null when signed out. Prefer /api/auth/me for the minimized application identity contract.",
				security: [{}, { cookieAuth: [] }],
				responses: {
					"200": jsonResponse("Provider session or null.", "NullableProviderSession"),
					...failureResponses,
				},
			},
		},
		"/api/auth/me": {
			get: {
				tags: ["Authentication"],
				operationId: "getCurrentIdentity",
				summary: "Get safe account identity and onboarding state",
				security: [{ cookieAuth: [] }],
				responses: {
					"200": jsonResponse("Only safe application fields are returned.", "Identity"),
					"401": jsonResponse("No valid session.", "Error"),
					...failureResponses,
				},
			},
		},
		"/api/auth/sign-out": {
			post: {
				tags: ["Authentication"],
				operationId: "signOut",
				summary: "Revoke the current session and clear its cookie",
				description: "Safe to call when already signed out. Only the current session is revoked.",
				security: [{}, { cookieAuth: [] }],
				responses: {
					"200": jsonResponse("Session ended or already absent.", "Success"),
					...failureResponses,
				},
			},
		},
		"/api/onboarding/complete": {
			post: {
				tags: ["Onboarding"],
				operationId: "completeOnboarding",
				summary: "Complete the minimal welcome checkpoint",
				description:
					"Requires a verified session. Idempotently records completion for the authenticated user; client-supplied user IDs are ignored. This is not the full profile/goal onboarding product.",
				security: [{ cookieAuth: [] }],
				responses: {
					"200": jsonResponse("Checkpoint completed.", "OnboardingResponse"),
					"401": jsonResponse("No verified session.", "Error"),
					...failureResponses,
				},
			},
		},
	},
	components: {
		securitySchemes: {
			cookieAuth: {
				type: "apiKey",
				in: "cookie",
				name: "__Secure-better-auth.session_token",
				description:
					"Browser-managed session set by email OTP verification. Local HTTP development uses better-auth.session_token without the secure prefix. Browsers cannot manually set Cookie headers; sign in using the verification operation or the login page instead.",
			},
		},
		schemas: {
			PreferencesUpdate: {
				type: "object",
				additionalProperties: false,
				required: ["expectedVersion"],
				anyOf: explicitPreference,
				properties: {
					...preferenceProperties,
					expectedVersion: {
						type: "integer",
						minimum: 0,
						maximum: Number.MAX_SAFE_INTEGER,
						description:
							"Use 0 for the first save, then the last returned version. A stale version returns 409 without overwriting data.",
					},
				},
			},
			HealthProfileUpdate: {
				type: "object",
				additionalProperties: false,
				required: ["expectedVersion"],
				properties: {
					heightCm: { type: ["number", "null"] },
					dateOfBirth: { type: ["string", "null"], format: "date" },
					fitnessLevel: {
						type: ["string", "null"],
						enum: ["beginner", "intermediate", "advanced", null],
					},
					plannedTrainingDaysPerWeek: { type: ["number", "null"] },
					equipment: { type: ["array", "null"], items: { type: "string", minLength: 1 } },
					trainingLimitations: {
						type: ["array", "null"],
						items: { $ref: "#/components/schemas/HealthProfileAnnotation" },
					},
					dietaryPreferences: { type: ["array", "null"], items: { type: "string", minLength: 1 } },
					allergies: {
						type: ["array", "null"],
						items: { $ref: "#/components/schemas/HealthProfileAnnotation" },
					},
					expectedVersion: { type: "integer", minimum: 0, maximum: Number.MAX_SAFE_INTEGER },
				},
			},
			HealthProfileAnnotation: {
				type: "object",
				additionalProperties: false,
				required: ["id"],
				properties: { id: { type: "string", minLength: 1 }, note: { type: "string" } },
			},
			HealthProfileSection: {
				oneOf: [
					{
						type: "object",
						additionalProperties: false,
						required: ["status", "data", "completeness", "updatedAt", "sourceRevision"],
						properties: {
							status: { type: "string", const: "no_data" },
							data: { type: "null" },
							completeness: { type: "string", const: "unknown" },
							updatedAt: { type: "null" },
							sourceRevision: { type: "null" },
						},
					},
					{
						type: "object",
						additionalProperties: false,
						required: ["status", "data", "completeness", "updatedAt", "sourceRevision"],
						properties: {
							status: { type: "string", const: "available" },
							data: {
								type: "object",
								additionalProperties: false,
								required: ["version", "updatedAt"],
								properties: {
									heightCm: { type: ["number", "null"] },
									dateOfBirth: { type: ["string", "null"], format: "date" },
									fitnessLevel: {
										type: ["string", "null"],
										enum: ["beginner", "intermediate", "advanced", null],
									},
									plannedTrainingDaysPerWeek: { type: ["number", "null"] },
									equipment: { type: ["array", "null"], items: { type: "string", minLength: 1 } },
									trainingLimitations: {
										type: ["array", "null"],
										items: { $ref: "#/components/schemas/HealthProfileAnnotation" },
									},
									dietaryPreferences: {
										type: ["array", "null"],
										items: { type: "string", minLength: 1 },
									},
									allergies: {
										type: ["array", "null"],
										items: { $ref: "#/components/schemas/HealthProfileAnnotation" },
									},
									version: { type: "integer", minimum: 1 },
									updatedAt: { type: "string", format: "date-time" },
								},
							},
							completeness: { type: "string", const: "partial" },
							updatedAt: { type: "string", format: "date-time" },
							sourceRevision: { type: "string", pattern: "^[1-9][0-9]*$" },
						},
					},
				],
			},
			HealthOnboardingStatus: {
				type: "object",
				additionalProperties: false,
				oneOf: [
					{
						required: ["status", "reason"],
						properties: {
							status: { type: "string", const: "incomplete" },
							reason: { type: ["string", "null"] },
						},
					},
					{
						required: ["status", "completed", "reportingTimezone"],
						properties: {
							status: { type: "string", const: "complete" },
							completed: { type: "boolean", const: true },
							reportingTimezone: { type: "string", minLength: 1 },
						},
					},
				],
			},
			PreferencesSection: {
				oneOf: [
					{
						type: "object",
						additionalProperties: false,
						required: ["status", "data", "completeness", "updatedAt", "sourceRevision"],
						properties: {
							status: { type: "string", const: "no_data" },
							data: { type: "null" },
							completeness: { type: "string", const: "unknown" },
							updatedAt: { type: "null" },
							sourceRevision: { type: "null" },
						},
					},
					{
						type: "object",
						additionalProperties: false,
						required: ["status", "data", "completeness", "updatedAt", "sourceRevision"],
						properties: {
							status: { type: "string", const: "available" },
							data: {
								type: "object",
								additionalProperties: false,
								required: ["version", "updatedAt"],
								anyOf: explicitPreference,
								properties: {
									...preferenceProperties,
									version: { type: "integer", minimum: 1 },
									updatedAt: { type: "string", format: "date-time" },
								},
							},
							completeness: { type: "string", const: "partial" },
							updatedAt: { type: "string", format: "date-time" },
							sourceRevision: { type: "string", pattern: "^[1-9][0-9]*$" },
						},
					},
				],
			},
			Health: {
				type: "object",
				required: ["success", "service", "message"],
				properties: {
					success: { type: "boolean", const: true },
					service: { type: "string", const: "aivo-api" },
					message: { type: "string" },
				},
			},
			Success: {
				type: "object",
				required: ["success"],
				properties: { success: { type: "boolean", const: true } },
			},
			Error: {
				description:
					"Application errors use {error:{code,message}}; Better Auth endpoints use their provider error shape.",
				oneOf: [
					{
						type: "object",
						required: ["error"],
						properties: {
							error: {
								type: "object",
								required: ["code", "message"],
								properties: { code: { type: "string" }, message: { type: "string" } },
							},
						},
					},
					{
						type: "object",
						required: ["message"],
						properties: { code: { type: "string" }, message: { type: "string" } },
					},
				],
			},
			SendCodeRequest: {
				type: "object",
				required: ["email", "type"],
				properties: {
					email: { type: "string", format: "email", maxLength: 254 },
					type: { type: "string", const: "sign-in" },
				},
			},
			VerifyCodeRequest: {
				type: "object",
				required: ["email", "otp"],
				properties: {
					email: { type: "string", format: "email", maxLength: 254 },
					otp: {
						type: "string",
						pattern: "^[0-9]{6}$",
						minLength: 6,
						maxLength: 6,
						writeOnly: true,
					},
				},
			},
			SafeUser: {
				type: "object",
				required: ["id", "email", "displayName", "emailVerified"],
				properties: {
					id: { type: "string" },
					email: { type: "string", format: "email" },
					displayName: { type: "string" },
					emailVerified: { type: "boolean" },
				},
			},
			Onboarding: {
				type: "object",
				required: ["completed"],
				properties: { completed: { type: "boolean" } },
			},
			Identity: {
				type: "object",
				required: ["user", "onboarding"],
				properties: { user: schema("SafeUser"), onboarding: schema("Onboarding") },
			},
			OnboardingResponse: {
				type: "object",
				required: ["onboarding"],
				properties: { onboarding: schema("Onboarding") },
			},
			ProviderUser: {
				type: "object",
				required: ["id", "email", "name", "emailVerified", "createdAt", "updatedAt"],
				properties: {
					id: { type: "string" },
					email: { type: "string", format: "email" },
					name: { type: "string" },
					emailVerified: { type: "boolean" },
					image: { type: ["string", "null"] },
					createdAt: { type: "string", format: "date-time" },
					updatedAt: { type: "string", format: "date-time" },
				},
			},
			SignInResponse: {
				type: "object",
				required: ["token", "user"],
				properties: {
					token: {
						type: "string",
						description: "Sensitive provider session token. Never log or share.",
						readOnly: true,
					},
					user: schema("ProviderUser"),
				},
			},
			NullableProviderSession: {
				oneOf: [
					{ type: "null" },
					{
						type: "object",
						required: ["user", "session"],
						properties: {
							user: schema("ProviderUser"),
							session: {
								type: "object",
								description:
									"Provider-owned session metadata, including sensitive token fields. Do not log or share.",
								properties: {
									id: { type: "string" },
									userId: { type: "string" },
									expiresAt: { type: "string", format: "date-time" },
									token: { type: "string", readOnly: true },
								},
							},
						},
					},
				],
			},
		},
	},
} as const;
