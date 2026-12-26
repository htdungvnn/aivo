const applicationErrors = {
	INVALID_INPUT: { status: 400, message: "The request is invalid." },
	UNAUTHORIZED: { status: 401, message: "Please sign in." },
	FORBIDDEN: { status: 403, message: "This operation is not allowed." },
	NOT_FOUND: { status: 404, message: "Not found." },
	VERSION_CONFLICT: {
		status: 409,
		message: "The record changed. Refetch and review before trying again.",
	},
	IDEMPOTENCY_CONFLICT: {
		status: 409,
		message: "This request key was already used for a different operation payload.",
	},
	PAYLOAD_TOO_LARGE: { status: 413, message: "The request payload is too large." },
	UNSUPPORTED_MEDIA_TYPE: { status: 415, message: "The media type is not supported." },
	VALIDATION_FAILED: { status: 422, message: "Review the supplied values." },
	RATE_LIMITED: { status: 429, message: "Please wait before trying again." },
	SERVICE_UNAVAILABLE: { status: 503, message: "The service is temporarily unavailable." },
} as const;

export type ApplicationErrorCode = keyof typeof applicationErrors;

/** Only allowlisted HTTP errors are exposed; arbitrary Error.message is never returned. */
export class ApplicationHttpError extends Error {
	readonly code: ApplicationErrorCode;
	constructor(code: ApplicationErrorCode) {
		super(applicationErrors[code].message);
		this.name = "ApplicationHttpError";
		this.code = code;
	}
}

export function applicationErrorResponse(error: ApplicationHttpError) {
	const { status, message } = applicationErrors[error.code];
	return { status, body: { error: { code: error.code, message } } };
}
