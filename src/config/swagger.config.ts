import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Museo de La Infamia — API')
    .setDescription(
      'API pública y de administración para el registro y moderación de denuncias ' +
      'relacionadas con los terremotos de Venezuela 2026.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'Firebase JWT' },
      'firebase-jwt',
    )
    .addTag('denuncias', 'Endpoints públicos de denuncias')
    .addTag('admin', 'Moderación (requiere token de admin)')
    .addTag('upload', 'Subida de archivos a Storage')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
    customSiteTitle: 'Museo de La Infamia — Docs',
  });
}