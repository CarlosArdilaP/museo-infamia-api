import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiCreatedResponse } from '@nestjs/swagger';
import { DenunciasService } from './denuncias.service';
import { CreateDenunciaDto } from './dto/create-denuncia.dto';
import { DenunciaResponseDto } from './dto/denuncia-response.dto';

@ApiTags('denuncias')
@Controller('denuncias')
export class DenunciasController {
  constructor(private readonly service: DenunciasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar denuncias aprobadas (público)' })
  @ApiResponse({ status: 200, type: [DenunciaResponseDto] })
  findAll(): Promise<DenunciaResponseDto[]> {
    return this.service.findAllApproved();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Enviar nueva denuncia (público, queda en revisión)' })
  @ApiCreatedResponse({ schema: { example: { id: 'abc123' } } })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  create(@Body() dto: CreateDenunciaDto): Promise<{ id: string }> {
    return this.service.create(dto);
  }
}
