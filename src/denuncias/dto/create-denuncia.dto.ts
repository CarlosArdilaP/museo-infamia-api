import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsArray,
  IsUrl,
  ArrayMaxSize,
  IsDateString,
} from 'class-validator';

export class CreateDenunciaDto {
  @ApiProperty({ example: 'Falta de ayuda humanitaria en sector Los Claveles', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  titulo: string;

  @ApiProperty({ example: 'Descripción detallada del hecho...', maxLength: 5000 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  descripcion: string;

  @ApiPropertyOptional({ example: 'Caracas, Municipio Sucre' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ubicacion?: string;

  @ApiPropertyOptional({ example: '2026-03-15' })
  @IsOptional()
  @IsDateString()
  fecha_incidente?: string;

  @ApiPropertyOptional({ example: 'Juan Pérez', description: 'Dejar vacío para denunciar anónimamente' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  nombre?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['https://twitter.com/...'],
    description: 'URLs de evidencia (máx. 10)',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  @ArrayMaxSize(10)
  links?: string[];

  @ApiPropertyOptional({
    type: [String],
    description: 'URLs públicas de imágenes en Firebase Storage (máx. 10)',
  })
  @IsOptional()
  @IsArray()
  @IsUrl({ require_tld: false }, { each: true })
  @ArrayMaxSize(10)
  imagenes?: string[];
}
