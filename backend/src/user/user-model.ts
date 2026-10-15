import { model, Schema } from 'mongoose';

import { comparePassword, hashPassword } from '../utilities/password-hashing';

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20
    },
    password: {
      type: String,
      required: true,
      select: false,
      minlength: 8,
      trim: true
    },
    stats: {
      wins: {
        type: Number,
        default: 0
      },
      losses: {
        type: Number,
        default: 0
      },
      draws: {
        type: Number,
        default: 0
      }
    }
  },
  {
    timestamps: true,
    methods: {
      verifyPassword(password: string): Promise<boolean> {
        return comparePassword(password, this.password);
      }
    }
  }
);

userSchema.pre('save', async function (): Promise<void> {
  if (!this.isModified('password')) {
    return;
  }
  this.password = await hashPassword(this.password);
});

export type User = {
  id: string;
  username: string;
  stats: {
    wins: number;
    losses: number;
    draws: number;
  };
};

export const User = model('User', userSchema);
