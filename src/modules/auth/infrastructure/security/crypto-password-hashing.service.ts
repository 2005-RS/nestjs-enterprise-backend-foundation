import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'crypto';
import { PasswordHashingService } from '../../application/services/password-hashing.service';

const DEFAULT_KEY_LENGTH = 64;
const DEFAULT_SCRYPT_COST = 16384;
const DEFAULT_SCRYPT_BLOCK_SIZE = 8;
const DEFAULT_SCRYPT_PARALLELIZATION = 1;

function runScrypt(
  plainText: string,
  salt: string,
  keyLength: number,
  cost: number,
  blockSize: number,
  parallelization: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      plainText,
      salt,
      keyLength,
      {
        N: cost,
        r: blockSize,
        p: parallelization,
      },
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(derivedKey as Buffer);
      },
    );
  });
}

@Injectable()
export class CryptoPasswordHashingService extends PasswordHashingService {
  async hash(plainText: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = await runScrypt(
      plainText,
      salt,
      DEFAULT_KEY_LENGTH,
      DEFAULT_SCRYPT_COST,
      DEFAULT_SCRYPT_BLOCK_SIZE,
      DEFAULT_SCRYPT_PARALLELIZATION,
    );

    return [
      'scrypt',
      DEFAULT_SCRYPT_COST,
      DEFAULT_SCRYPT_BLOCK_SIZE,
      DEFAULT_SCRYPT_PARALLELIZATION,
      salt,
      derivedKey.toString('hex'),
    ].join('$');
  }

  async verify(plainText: string, passwordHash: string): Promise<boolean> {
    const parts = passwordHash.split('$');

    if (parts.length !== 6 || parts[0] !== 'scrypt') {
      return false;
    }

    const [, costValue, blockSizeValue, parallelizationValue, salt, hash] = parts;
    const expectedHash = Buffer.from(hash, 'hex');

    if (expectedHash.length === 0) {
      return false;
    }

    const derivedKey = await runScrypt(
      plainText,
      salt,
      expectedHash.length,
      Number.parseInt(costValue, 10),
      Number.parseInt(blockSizeValue, 10),
      Number.parseInt(parallelizationValue, 10),
    );

    return timingSafeEqual(expectedHash, derivedKey);
  }
}
