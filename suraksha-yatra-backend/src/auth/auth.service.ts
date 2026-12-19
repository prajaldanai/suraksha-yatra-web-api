import { Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';

// How many times bcrypt "mixes" the password. Higher = safer but slower.
// 10 is the common beginner-friendly value.
const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  // Turns a plain password like "mypass123" into an unreadable hash.
  // The hash is what we store in MongoDB - never the real password.
  async hashPassword(plainPassword: string): Promise<string> {
    return hash(plainPassword, SALT_ROUNDS);
  }
}
