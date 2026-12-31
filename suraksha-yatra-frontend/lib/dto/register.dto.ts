import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, MaxLength, MinLength } from "class-validator";
import { MatchesField } from "./match.decorator";

// The fields of the registration form. The limits match the NestJS backend.
// Decorators run from the bottom up, so "is required" is checked first.
export class RegisterDto {
  // Spaces at the start and end are removed, so a name of only spaces is empty.
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @MaxLength(50, { message: "Full name must be at most 50 characters" })
  @MinLength(2, { message: "Full name must be at least 2 characters" })
  @IsNotEmpty({ message: "Full name is required" })
  name!: string;

  @IsEmail({}, { message: "Enter a valid email address" })
  @IsNotEmpty({ message: "Email is required" })
  email!: string;

  @MaxLength(64, { message: "Password must be at most 64 characters" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  @IsNotEmpty({ message: "Password is required" })
  password!: string;

  @MatchesField("password", { message: "Passwords do not match" })
  @IsNotEmpty({ message: "Confirm your password" })
  confirmPassword!: string;
  //complete code 
}
