export interface RespuestaLogin {
  token: string;
  cliente: { id: number; nombre: string; rol: string };
}



// Lo que responde GET /auth/perfil (ruta protegida)
export interface Perfil {
  id: number;
  nombre: string;
  email: string;
  rol: string;
}

