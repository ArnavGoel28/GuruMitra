// An error whose message is safe and useful to show to the person.
export class AppError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
