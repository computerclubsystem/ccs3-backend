import { createHash, randomUUID } from 'node:crypto';

export class CryptoHelper {
    getSha512(value: string): string {
        const hash = createHash('sha512').update(value).digest('hex');
        return hash;
    }

    getRandomUUID(): string {
        return randomUUID().toString();
    }
}