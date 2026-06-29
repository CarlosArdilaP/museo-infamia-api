import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { SignedUrlDto } from './dto/signed-url.dto';

@ApiTags('upload')
@Controller('upload')
export class UploadController {
  constructor(private readonly service: UploadService) {}

  @Post('signed-url')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Obtener URL firmada para subir imagen directamente a Firebase Storage',
    description:
      'Devuelve una URL pre-firmada válida 15 minutos. El cliente sube la imagen ' +
      'con un PUT a esa URL y luego incluye el publicUrl al enviar la denuncia.',
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        signedUrl: 'https://storage.googleapis.com/...',
        publicUrl: 'https://storage.googleapis.com/museo-infamia-vzla.../imagen.jpg',
        fileName: 'denuncias/abc123/uuid.jpg',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Tipo de archivo no permitido' })
  getSignedUrl(@Body() dto: SignedUrlDto) {
    return this.service.getSignedUrl(dto);
  }
}
