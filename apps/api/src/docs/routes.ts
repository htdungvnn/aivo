import { Hono } from "hono";
import { swaggerUI } from "@hono/swagger-ui";
import { openApiDocument } from "./openapi";

/** Public documentation has no dependency on a configured authentication backend. */
export function createDocsRoutes() {
	const docs = new Hono();
	docs.use("*", async (c, next) => {
		c.header("X-Content-Type-Options", "nosniff");
		c.header("Referrer-Policy", "no-referrer");
		c.header("Cache-Control", "no-store");
		await next();
	});
	const ui = swaggerUI({
		title: "AIVO API Documentation",
		url: "/api/openapi.json",
		baseUrl: "/api/docs/assets",
		deepLinking: true,
		docExpansion: "list",
		persistAuthorization: false,
		queryConfigEnabled: false,
		validatorUrl: "",
		withCredentials: true,
		tryItOutEnabled: false,
		supportedSubmitMethods: ["get", "post"],
	});
	docs.get("/docs", ui);
	docs.get("/docs/", ui);
	docs.get("/openapi.json", (c) => c.json(openApiDocument));
	docs.get("/docs/assets/swagger-ui-dist/swagger-ui.css", async (c) => {
		const { default: stylesheet } = await import("swagger-ui-dist/swagger-ui.css?raw");
		c.header("Content-Type", "text/css; charset=utf-8");
		return c.body(stylesheet);
	});
	docs.get("/docs/assets/swagger-ui-dist/swagger-ui-bundle.js", async (c) => {
		const { default: bundle } = await import("swagger-ui-dist/swagger-ui-bundle.js?raw");
		c.header("Content-Type", "text/javascript; charset=utf-8");
		return c.body(bundle);
	});
	docs.get("/docs/assets/swagger-ui-dist/LICENSE", async (c) => {
		const { default: license } = await import("swagger-ui-dist/LICENSE?raw");
		return c.text(license);
	});
	return docs;
}
