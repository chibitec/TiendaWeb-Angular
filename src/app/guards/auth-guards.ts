import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../servicios/auth';

// Segundo portero: no basta con sesión, hay que ser admin
export const adminGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.esAdmin()) {
    return true;                                  // admin: pasa
  }
  // sin sesión -> a ingresar; cliente -> al inicio
  return router.createUrlTree([auth.token() ? '/' : '/login']);
};

// Permite consultar la confirmación del pedido solo con una sesión iniciada.
export const sesionGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return auth.token() ? true : router.createUrlTree(['/login']);
};
