import { registerDecorator, type ValidationOptions } from "class-validator";

// A custom rule: this field must be exactly the same as another field.
export function MatchesField(otherField: string, options?: ValidationOptions) {
  return function (target: object, propertyName: string) {
    registerDecorator({
      name: "matchesField",
      target: target.constructor,
      propertyName,
      options,
      validator: {
        validate(value, args) {
          return value === (args?.object as Record<string, unknown>)[otherField];
        },
      },
    });
  };
}
