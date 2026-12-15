import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from "@nestjs/swagger";

/**
 * Generates the reviewed OpenAPI v1 specification from live NestJS route metadata.
 */
export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle("UniBridge API")
    .setDescription(
      "Versioned /api/v1 contract for UniBridge web and mobile clients.",
    )
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();

  return SwaggerModule.createDocument(app, config);
}
