import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/** Equivale a @NotBlank del backend: requerido y no solo espacios. */
export const obligatorio = [Validators.required, Validators.pattern(/\S/)];

/** Precios: mayor a 0, hasta 8 enteros y 2 decimales (@Positive y @Digits del backend). */
export const precio = [Validators.required, Validators.min(0.01), Validators.max(99999999.99), Validators.pattern(/^\d+(\.\d{1,2})?$/)];

/** Falla de la orden: de 10 a 500 caracteres sin contar los espacios de los extremos. */
export function largoFalla(c: AbstractControl): ValidationErrors | null {
  const largo = (c.value ?? '').trim().length;
  return largo >= 10 && largo <= 500 ? null : { largo: true };
}

/** Fecha AAAA-MM-DD igual o posterior a la minima. */
export function noAntesDe(minima: string): ValidatorFn {
  return (c) => c.value && c.value < minima ? { pasada: true } : null;
}
