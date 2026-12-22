import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './login.component.html',
})
export class LoginComponent {
  mostrarClave = false;
  error = '';

  // TODO semana 5: agregar validadores (correo obligatorio y con formato, clave obligatoria)
  form = this.fb.group({
    correo: [''],
    password: [''],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  ingresar(): void {
    this.error = '';
    const { correo, password } = this.form.value;
    // TODO semana 5: auth.login() debe devolver un Observable y mostrar this.error si el backend responde 401
    if (this.auth.login(correo ?? '', password ?? '')) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error = 'Credenciales incorrectas';
    }
  }
}
