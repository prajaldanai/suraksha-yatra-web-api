import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

// The global ValidationPipe uses enableImplicitConversion, which would quietly
// turn a number like 12345678 into the string "12345678".
// This helper reads the ORIGINAL value instead, so numbers are rejected by
// @IsString(). For text it also removes spaces at the start and end.
const keepOriginalAndTrim = ({ obj, key }: { obj: any; key: string }) => {
  const value = obj[key];
  return typeof value === 'string' ? value.trim() : value;
};

export class CreateUserDto {
  @Transform(keepOriginalAndTrim)
  @IsString({ message: 'name must be a string' })
  @IsNotEmpty({ message: 'name is required' })
  @MinLength(2, { message: 'name must be at least 2 characters' })
  @MaxLength(50, { message: 'name must be at most 50 characters' })
  name: string;

  @Transform(keepOriginalAndTrim)
  @IsString({ message: 'email must be a string' })
  @IsEmail({}, { message: 'email must be a valid email address' })
  email: string;

  // Passwords are NOT trimmed - spaces can be part of a password.
  @Transform(({ obj }) => obj.password)
  @IsString({ message: 'password must be a string' })
  @MinLength(6, { message: 'password must be at least 6 characters' })
  @MaxLength(64, { message: 'password must be at most 64 characters' })
  password: string;
}
