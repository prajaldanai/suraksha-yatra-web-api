import "reflect-metadata";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";

// Runs the same resolver as the forms and returns { field: message }.
export async function getErrors(dto: new () => object, values: Record<string, string>) {
  const result = await classValidatorResolver(dto)(values, undefined, {
    fields: {},
    shouldUseNativeValidation: false,
  });
  const errors = result.errors as Record<string, { message?: string }>;
  return Object.fromEntries(Object.entries(errors).map(([field, e]) => [field, e.message]));
}
