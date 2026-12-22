import { Validators } from '@angular/forms';

/** Equivale a @NotBlank del backend: requerido y no solo espacios. */
export const obligatorio = [Validators.required, Validators.pattern(/\S/)];
