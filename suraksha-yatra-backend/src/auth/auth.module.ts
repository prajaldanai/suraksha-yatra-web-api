import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';

// Sprint 1: the Auth module only offers password hashing.
// Login and JWT will be added in a later sprint.
@Module({
  providers: [AuthService],
  exports: [AuthService], // exported so UsersModule can use AuthService
})
export class AuthModule {}
