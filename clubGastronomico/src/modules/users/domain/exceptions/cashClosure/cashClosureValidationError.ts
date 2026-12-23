export class cashClosureValidationError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "cashClosureValidationError";
  }
}
