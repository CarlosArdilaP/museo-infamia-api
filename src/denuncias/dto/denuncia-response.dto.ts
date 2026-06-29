import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DenunciaResponseDto {
  @ApiProperty({ example: 'abc123' })
  id: string;

  @ApiProperty({ example: 'Falta de ayuda humanitaria' })
  titulo: string;

  @ApiProperty({ example: 'Descripción detallada...' })
  descripcion: string;

  @ApiProperty({ example: 'Caracas, Municipio Sucre' })
  ubicacion: string;

  @ApiPropertyOptional({ example: '2026-03-15' })
  fecha_incidente: string | null;

  @ApiProperty({ example: 'Anónimo' })
  nombre: string;

  @ApiProperty({ type: [String], example: ['https://twitter.com/...'] })
  links: string[];

  @ApiProperty({ type: [String] })
  imagenes: string[];

  @ApiProperty({ example: '2026-03-20T10:00:00.000Z' })
  creado_en: Date | null;
}
