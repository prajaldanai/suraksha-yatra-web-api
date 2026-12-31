import { IsEmail, IsNotEmpty, MaxLength, MinLength } from "class-validator";

// The fields of the login form and the rules for each one.
// Decorators run from the bottom up, so "is required" is checked first.
export class LoginDto {
  @IsEmail({}, { message: "Enter a valid email address" })
  @IsNotEmpty({ message: "Email is required" })
  email!: string;

  // Same length limits as the NestJS backend.
  @MaxLength(64, { message: "Password must be at most 64 characters" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @IsNotEmpty({ message: "Password is required" })
  password!: string;
}
