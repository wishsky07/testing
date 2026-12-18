/**
 * 로그인 계정 다루기
 * @description
 *  - 로그인할 수 있는 계정은 설정값 NUXT_AUTH_USERS(「아이디:비밀번호」 를 쉼표로 이음)에 적어 둔 것뿐이다. 가입은 없다
 *  - 처음 로그인할 때 설정값의 비밀번호를 되돌릴 수 없는 값으로 바꿔 exam_accounts 표에 넣는다. 그 뒤로는 표의 값으로 확인한다(비밀번호를 바꿀 수 있게)
 *  - 설정값에서 지운 아이디는 표에 남아 있어도 로그인하지 못한다
 *  - 아이디가 admin 이면 관리자(admin), 그 밖은 사용자(user) 권한이다. 관리자만 문제 관리 화면에 들어간다
 *  - verifyLogin — 아이디 · 비밀번호가 맞으면 계정(아이디 · 권한)을, 아니면 null 을 돌려준다
 *  - changePassword — 지금 비밀번호가 맞을 때만 새 비밀번호로 바꾼다. 틀리면 false
 * @author ky
 */

export type AccountRoleType = 'admin' | 'user';

export type AuthUserType = {
    username : string;
    role : AccountRoleType;
};

const configUsers = () : Map<string, string> => {
    const raw = String(useRuntimeConfig().authUsers || '');
    const users = new Map<string, string>();

    for (const pair of raw.split(',')) {
        const index = pair.indexOf(':');
        if (index <= 0) continue;

        const id = pair.slice(0, index).trim();
        const pw = pair.slice(index + 1);

        if (id && pw) users.set(id, pw);
    }

    return users;
};

const findOrSeed = async (username : string) : Promise<{ username : string; hash : string; role : AccountRoleType } | null> => {
    const seed = configUsers().get(username);
    if (seed === undefined) return null;

    const db = useDb();
    const { rows } = await db.query<{ username : string; password_hash : string; role : AccountRoleType }>(
        'SELECT username, password_hash, role FROM exam_accounts WHERE username = $1',
        [ username ],
    );

    if (rows[0]) return { username : rows[0].username, hash : rows[0].password_hash, role : rows[0].role };

    const role : AccountRoleType = username === 'admin' ? 'admin' : 'user';
    const hash = await hashPassword(seed);

    await db.query(
        'INSERT INTO exam_accounts (username, password_hash, role) VALUES ($1, $2, $3) ON CONFLICT (username) DO NOTHING',
        [ username, hash, role ],
    );

    const again = await db.query<{ username : string; password_hash : string; role : AccountRoleType }>(
        'SELECT username, password_hash, role FROM exam_accounts WHERE username = $1',
        [ username ],
    );

    return again.rows[0] ? { username : again.rows[0].username, hash : again.rows[0].password_hash, role : again.rows[0].role } : null;
};

export const accountStore = {
    async verifyLogin(username : string, plain : string) : Promise<AuthUserType | null> {
        const account = await findOrSeed(username);

        if (!account || !(await verifyPassword(plain, account.hash))) return null;

        return { username : account.username, role : account.role };
    },

    async changePassword(username : string, current : string, next : string) : Promise<boolean> {
        const account = await findOrSeed(username);

        if (!account || !(await verifyPassword(current, account.hash))) return false;

        await useDb().query(
            'UPDATE exam_accounts SET password_hash = $2, updated_at = now() WHERE username = $1',
            [ username, await hashPassword(next) ],
        );

        return true;
    },
};
