/**
 * 응시 기록 삭제
 * @description
 *  - 나의 기록 화면에서 응시 하나를 지운다. 오답노트는 그대로 둔다. 없거나 다른 계정 것이면 404
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const removed = await attemptStore.remove(user.username, String(getRouterParam(event, 'id') ?? ''));

    if (!removed) throw createError({ statusCode : 404, message : '없는 응시 기록입니다.' });

    return { ok : true };
});
