import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { AuthService } from '../auth/auth.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User, UserDocument } from './entities/user.entity.js';

// MongoDB uses error code 11000 when a unique field (our email) is repeated.
function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number })?.code === 11000;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly authService: AuthService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    // Emails are not case-sensitive, so we always store them in lowercase.
    const email = createUserDto.email.toLowerCase();

    // 1. Friendly check: is this email already used?
    const existingUser = await this.userModel.exists({ email });
    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    // 2. Hash the password before it goes anywhere near the database.
    const hashedPassword = await this.authService.hashPassword(
      createUserDto.password,
    );

    // 3. Save the user. If two people register the same email at the same
    //    moment, the check above can miss it, but the database unique index
    //    still stops it. We turn that database error into the same 409 reply.
    let savedUser: UserDocument;
    try {
      savedUser = await this.userModel.create({
        name: createUserDto.name,
        email,
        password: hashedPassword,
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('Email is already registered');
      }
      throw error;
    }

    // 4. Build the response by hand, so the password hash is never included.
    return {
      id: savedUser._id.toString(),
      name: savedUser.name,
      email: savedUser.email,
      createdAt: savedUser.createdAt,
    };
  }

  // The methods below are the generated placeholders.
  // They are not part of Sprint 1.
  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, _updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
