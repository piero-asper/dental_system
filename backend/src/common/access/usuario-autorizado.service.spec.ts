import { PrismaService } from '../prisma/prisma.service';
import { UsuarioAutorizadoService } from './usuario-autorizado.service';

describe('UsuarioAutorizadoService', () => {
  const authUserId = 'd858141e-5786-48b7-8329-14ccebe10772';
  const prisma = {
    configuracionAccesoUsuario: {
      findUnique: jest.fn()
    }
  };
  const service = new UsuarioAutorizadoService(prisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('indica que no hay usuario autorizado cuando la lista blanca esta vacia', async () => {
    prisma.configuracionAccesoUsuario.findUnique.mockResolvedValue(null);

    await expect(service.verificarAcceso(authUserId)).resolves.toEqual({ configurado: false, autorizado: false });
  });

  it('autoriza solo al UUID configurado sin exponerlo', async () => {
    prisma.configuracionAccesoUsuario.findUnique.mockResolvedValue({ authUserId });

    await expect(service.verificarAcceso(authUserId)).resolves.toEqual({ configurado: true, autorizado: true });
    await expect(service.verificarAcceso('d5e4a933-8515-4c88-8f89-74d455c29461')).resolves.toEqual({ configurado: true, autorizado: false });
  });
});
