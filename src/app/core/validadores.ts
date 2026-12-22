import { Validators } from '@angular/forms';

/** Equivale a @NotBlank del backend: requerido y no solo espacios. */
export const obligatorio = [Validators.required, Validators.pattern(/\S/)];

/** Precios: mayor a 0, hasta 8 enteros y 2 decimales (@Positive y @Digits del backend). */
export const precio = [Validators.required, Validators.min(0.01), Validators.max(99999999.99), Validators.pattern(/^\d+(\.\d{1,2})?$/)];
