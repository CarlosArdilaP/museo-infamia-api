import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum EstadoDenuncia {
  APROBADA = 'aprobada',
  RECHAZADA = 'rechazada',
}

export class ModerarDenunciaDto {
  @ApiProperty({ enum: EstadoDenuncia, example: EstadoDenuncia.APROBADA })
  @IsEnum(EstadoDenuncia)
  estado: EstadoDenuncia;

  @ApiPropertyOptional({ example: 'Verificado con fuentes adicionales', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  nota?: string;
}
