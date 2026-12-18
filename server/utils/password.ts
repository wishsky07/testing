import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

/**
 * 비밀번호 만들기 · 확인
 * @description
 *  - Node 에 들어 있는 scrypt 로 되돌릴 수 없는 값을 만든다. 따로 설치할 것이 없다
 *  - 담기는 모양 : scrypt$N$r$p$소금(base64)$결과(base64)
 *  - 견줄 때는 시간이 일정하게 걸리는 방법을 쓴다.
 *    앞에서부터 한 글자씩 비교하면 걸리는 시간으로 값을 짚어낼 수 있다
 *  - verifyPassword 는 담긴 값의 형식이 깨졌거나 비어 있으면 언제나 false 다
 * @author ky
 */

const scrypt = promisify(scryptCb) as (
    pw : string | Buffer, salt : Buffer, keylen : number, opts : object,
) => Promise<Buffer>;

const PARAMS = { N : 16384, r : 8, p : 1 };
const KEYLEN = 64;

export const hashPassword = async (plain : string) : Promise<string> => {
    const salt = randomBytes(16);
    const key = await scrypt(plain.normalize('NFKC'), salt, KEYLEN, PARAMS);

    return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString('base64')}$${key.toString('base64')}`;
};

export const verifyPassword = async (plain : string, stored : string) : Promise<boolean> => {
    if (!stored) return false;

    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;

    const [ , n, r, p, saltB64, keyB64 ] = parts;

    try {
        const salt = Buffer.from(saltB64!, 'base64');
        const expected = Buffer.from(keyB64!, 'base64');

        const actual = await scrypt(plain.normalize('NFKC'), salt, expected.length, {
            N : Number(n), r : Number(r), p : Number(p),
        });

        return actual.length === expected.length && timingSafeEqual(actual, expected);
    } catch {
        return false;
    }
};
