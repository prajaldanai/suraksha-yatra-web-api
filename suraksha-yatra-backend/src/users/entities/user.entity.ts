import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

// A "document" is one saved user row in MongoDB.
export type UserDocument = HydratedDocument<User>;

// timestamps: true makes MongoDB add createdAt and updatedAt automatically.
@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  // unique: true creates a database index, so two users can never share
  // an email even if two requests arrive at the same moment.
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  email: string;

  // This field holds the bcrypt HASH, not the real password.
  // select: false means normal queries do not load it.
  @Prop({ required: true, select: false })
  password: string;

  // These two are filled in by MongoDB (timestamps: true).
  // They have no @Prop because we only need them for TypeScript.
  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
