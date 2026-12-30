import { UsuarioAutorizadoService } from '../src/common/access/usuario-autorizado.service';

export function usuarioAutorizadoDePrueba(actor: string) {
  return {
    provide: UsuarioAutorizadoService,
    useValue: {
      verificarAcceso: async (authUserId: string) => ({
        configurado: true,
        autorizado: authUserId === actor
      })
    } satisfies Pick<UsuarioAutorizadoService, 'verificarAcceso'>
  };
}
