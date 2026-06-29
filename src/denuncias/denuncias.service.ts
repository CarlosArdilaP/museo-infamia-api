import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { FirebaseService } from '../firebase/firebase.service';
import { CreateDenunciaDto } from './dto/create-denuncia.dto';
import { DenunciaResponseDto } from './dto/denuncia-response.dto';

@Injectable()
export class DenunciasService {
  constructor(private readonly firebase: FirebaseService) {}

  async findAllApproved(): Promise<DenunciaResponseDto[]> {
    try {
      const snap = await this.firebase.firestore
        .collection('denuncias')
        .where('estado', '==', 'aprobada')
        .orderBy('creado_en', 'desc')
        .limit(100)
        .get();

      return snap.docs.map((doc) => this.toResponse(doc));
    } catch (err) {
      throw new InternalServerErrorException('Error al obtener denuncias');
    }
  }

  async create(dto: CreateDenunciaDto): Promise<{ id: string }> {
    try {
      const data = {
        titulo: dto.titulo.trim(),
        descripcion: dto.descripcion.trim(),
        ubicacion: dto.ubicacion?.trim() ?? '',
        fecha_incidente: dto.fecha_incidente ?? null,
        nombre: dto.nombre?.trim() || 'Anónimo',
        links: dto.links ?? [],
        imagenes: dto.imagenes ?? [],
        estado: 'pendiente',
        creado_en: admin.firestore.FieldValue.serverTimestamp(),
      };

      const ref = await this.firebase.firestore.collection('denuncias').add(data);
      return { id: ref.id };
    } catch (err) {
      throw new InternalServerErrorException('Error al guardar la denuncia');
    }
  }

  private toResponse(doc: admin.firestore.QueryDocumentSnapshot): DenunciaResponseDto {
    const d = doc.data();
    return {
      id: doc.id,
      titulo: d['titulo'],
      descripcion: d['descripcion'],
      ubicacion: d['ubicacion'] ?? '',
      fecha_incidente: d['fecha_incidente'] ?? null,
      nombre: d['nombre'] ?? 'Anónimo',
      links: d['links'] ?? [],
      imagenes: d['imagenes'] ?? [],
      creado_en: d['creado_en'] instanceof admin.firestore.Timestamp
        ? d['creado_en'].toDate()
        : null,
    };
  }
}
