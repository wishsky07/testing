/**
 * 로그아웃
 * @description
 *  - 로그인 상태(쿠키)를 지운다
 * @author ky
 */
export default defineEventHandler(async event => {
    await endSession(event);

    return { ok : true };
});
