export class AiError extends Error {
  constructor(code, message, details = undefined) {
    super(message)
    this.name = 'AiError'
    this.code = code
    this.details = details
  }
}
