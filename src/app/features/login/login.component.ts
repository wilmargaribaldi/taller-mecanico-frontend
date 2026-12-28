import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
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
  enviando = false;

  form = this.fb.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router, route: ActivatedRoute) {
    if (route.snapshot.queryParamMap.has('expirada')) {
      this.error = 'Su sesión expiró. Ingrese nuevamente.';
    }
  }

  invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  ingresar(): void {
    this.error = '';
    this.enviando = true;
    const { correo, password } = this.form.value;
    this.auth.login(correo!, password!).subscribe({
      // El Mecanico no entra al dashboard: rolGuard lo lleva a sus ordenes.
      next: () => this.router.navigate(['/dashboard']),
      error: (e: HttpErrorResponse) => {
        this.enviando = false;
        this.error = e.error?.mensaje ?? 'No se pudo conectar con el servidor';
      },
    });
  }
}
