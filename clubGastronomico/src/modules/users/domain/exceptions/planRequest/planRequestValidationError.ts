export class planRequestValidationError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "planRequestValidationError";
  }
}
