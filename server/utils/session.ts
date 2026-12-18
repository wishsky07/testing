import type { H3Event } from 'h3';

/**
 * 로그인 상태 · 창구 출입 확인
 * @description
 *  - 암호화된 쿠키(testing-session)에 로그인한 아이디와 권한을 담는다. 서버에 따로 표를 두지 않는다
 *  - 쿠키를 잠그는 열쇠는 .env 의 NUXT_SESSION_PASSWORD(32자 이상)에서 읽는다. 짧거나 없으면 「로그인 설정이 올바르지 않습니다」 로 알린다
 *  - 쿠키의 Secure 는 들어온 요청이 HTTPS 인지 보고 정한다. HTTP 로 여는 이 PC 에서도 로그인이 되게 하기 위해서다
 *  - 로그인 상태는 7일 유지된다
 *  - getAuthUser — 로그인한 계정(아이디 · 권한). 없으면 null
 *  - requireUser — 로그인하지 않았으면 401 로 알린다. 화면 문지기(middleware/auth.global.ts)는 화면을 옮길 때만 보므로, 주소를 직접 부르는 것은 여기서 막는다
 *  - requireAdmin — 로그인에 더해 관리자인지 본다. 아니면 403
 * @author ky
 */

const COOKIE = 'testing-session';
const MAX_AGE = 60 * 60 * 24 * 7;

type SessionDataType = { username? : string; role? : AccountRoleType };

const sessionConfig = (event : H3Event) => {
    const password = String(useRuntimeConfig().sessionPassword || '');

    if (password.length < 32) {
        throw createError({ statusCode : 500, message : '로그인 설정이 올바르지 않습니다. NUXT_SESSION_PASSWORD 를 확인해 주세요.' });
    }

    return {
        name : COOKIE,
        password,
        maxAge : MAX_AGE,
        cookie : {
            sameSite : 'lax' as const,
            httpOnly : true,
            secure : getRequestProtocol(event) === 'https',
        },
    };
};

export const startSession = async (event : H3Event, user : AuthUserType) => {
    const session = await useSession<SessionDataType>(event, sessionConfig(event));
    await session.update({ username : user.username, role : user.role });
};

export const endSession = async (event : H3Event) => {
    const session = await useSession<SessionDataType>(event, sessionConfig(event));
    await session.clear();
};

export const getAuthUser = async (event : H3Event) : Promise<AuthUserType | null> => {
    const session = await useSession<SessionDataType>(event, sessionConfig(event));
    const { username, role } = session.data ?? {};

    return username && role ? { username, role } : null;
};

export const requireUser = async (event : H3Event) : Promise<AuthUserType> => {
    const user = await getAuthUser(event);

    if (!user) throw createError({ statusCode : 401, message : '로그인이 필요합니다.' });

    return user;
};

export const requireAdmin = async (event : H3Event) : Promise<AuthUserType> => {
    const user = await requireUser(event);

    if (user.role !== 'admin') throw createError({ statusCode : 403, message : '관리자만 쓸 수 있는 메뉴입니다.' });

    return user;
};
