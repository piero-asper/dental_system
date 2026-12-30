import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type ResultadoAccesoUsuario = {
  configurado: boolean;
  autorizado: boolean;
};

@Injectable()
export class UsuarioAutorizadoService {
  constructor(private readonly prisma: PrismaService) {}

  async verificarAcceso(authUserId: string): Promise<ResultadoAccesoUsuario> {
    const configuracion = await this.prisma.configuracionAccesoUsuario.findUnique({
      where: { singleton: true },
      select: { authUserId: true }
    });

    if (!configuracion) {
      return { configurado: false, autorizado: false };
    }

    return {
      configurado: true,
      autorizado: configuracion.authUserId === authUserId
    };
  }
}
