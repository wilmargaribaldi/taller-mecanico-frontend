import { Injectable } from '@angular/core';

/**
 * TODO semana 5: conectar con el backend.
 *  1. Inyectar HttpClient.
 *  2. login(): POST {API_URL}/api/auth/login con { correo, password }.
 *  3. Guardar token, nombre y rol (por ejemplo en localStorage).
 *  4. logout(): borrar lo guardado.
 *
 * Mientras tanto simula un usuario administrador para poder navegar la maqueta.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  nombre = 'Admin de prueba';
  rol = 'ADMINISTRADOR'; // ADMINISTRADOR | RECEPCIONISTA | MECANICO
  token: string | null = null;

  estaAutenticado(): boolean {
    return true; // TODO: devolver true solo si hay un token valido
  }

  login(correo: string, password: string): boolean {
    // TODO: llamar al backend y guardar el token
    return true;
  }

  logout(): void {
    // TODO: borrar el token y los datos del usuario
  }
}
