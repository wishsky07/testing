import { Pool } from 'pg';

/**
 * 데이터베이스 연결
 * @description
 *  - 서버가 쓰는 연결 묶음을 한 번만 만들어 두고 모든 요청이 나눠 쓴다
 *  - 접속 정보는 .env 의 NUXT_DB_*(호스트 · 포트 · DB 이름 · 사용자 · 비밀번호)에 두고 runtimeConfig 로 읽는다. 코드에 적지 않는다
 *  - 운영은 Supabase 의 PostgreSQL(연결 풀러 주소)에 붙는다. 이 PC(localhost · 127.0.0.1)가 아니면 암호화 연결(SSL)로 붙는다
 *  - Vercel 처럼 요청마다 서버가 새로 뜨는 곳에서도 연결이 쌓이지 않게 연결 수를 3개까지만 둔다
 *  - DB 의 시간대는 UTC 그대로 둔다. Supabase 연결 풀러는 연결마다 시간대를 정하는 설정을 받지 않으므로, 시각을 글자로 바꿀 때는 SQL 에서 AT TIME ZONE 'Asia/Seoul' 로 한국 시간으로 바꾼다
 *  - 접속 정보가 비어 있으면 「DB 설정이 없습니다」 로 알린다
 *  - withTransaction — 한 묶음으로 처리할 일(채점 · 오답노트 반영 등)을 하나의 연결에서 BEGIN · COMMIT 으로 감싼다. 중간에 실패하면 모두 되돌린다
 * @author ky
 */

let pool : Pool | null = null;

export const useDb = () : Pool => {
    if (pool) return pool;

    const config = useRuntimeConfig();
    const host = String(config.dbHost || '');

    if (!host) throw createError({ statusCode : 500, message : 'DB 설정이 없습니다. .env 의 NUXT_DB_* 값을 확인해 주세요.' });

    const local = [ 'localhost', '127.0.0.1' ].includes(host);

    pool = new Pool({
        host,
        port : Number(config.dbPort || 5432),
        database : String(config.dbName || 'postgres'),
        user : String(config.dbUser || ''),
        password : String(config.dbPassword || '') || undefined,
        ssl : local ? false : { rejectUnauthorized : false },
        max : 3,
        idleTimeoutMillis : 10000,
        connectionTimeoutMillis : 10000,
    });

    return pool;
};

export const withTransaction = async <T>(work : (client : import('pg').PoolClient) => Promise<T>) : Promise<T> => {
    const client = await useDb().connect();

    try {
        await client.query('BEGIN');
        const result = await work(client);
        await client.query('COMMIT');

        return result;
    } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
    } finally {
        client.release();
    }
};
