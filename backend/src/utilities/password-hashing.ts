import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;

  return `${salt}:${derivedKey.toString('hex')}`;
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  const hashParts = hash.split(':');
  const salt = hashParts[0];
  const key = hashParts[1];
  if (!salt || !key) {
    return false;
  }
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;

  return timingSafeEqual(keyBuffer, derivedKey);
};
