/**
 * 로그인
 * @description
 *  - 아이디 · 비밀번호를 받아 맞으면 로그인 상태(암호화된 쿠키)를 만든다. 정해 둔 계정(NUXT_AUTH_USERS)만 들어올 수 있다
 *  - 아이디가 없든 비밀번호가 틀리든 같은 문구로 알린다. 어느 쪽이 틀렸는지 알려주면 아이디가 있는지 짚어낼 수 있다
 *  - 돌려주는 계정에는 아이디와 권한(admin · user)이 있다
 * @author ky
 */
export default defineEventHandler(async event => {
    const body = await readBody<{ username? : string; password? : string }>(event);

    const username = String(body?.username ?? '').trim();
    const plain = String(body?.password ?? '');

    if (!username || !plain) throw createError({ statusCode : 400, message : '아이디와 비밀번호를 입력해 주세요.' });

    const user = await accountStore.verifyLogin(username, plain);

    if (!user) throw createError({ statusCode : 401, message : '아이디 또는 비밀번호가 올바르지 않습니다.' });

    await startSession(event, user);

    return { user };
});
