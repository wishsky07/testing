/**
 * 문항 삭제
 * @description
 *  - 관리자만. 문항과 그 문항의 오답노트가 함께 지워진다. 응시 기록에서는 빠진다. 없으면 404
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    const removed = await setStore.deleteQuestion(readId(getRouterParam(event, 'id'), '없는 문항입니다.'));

    if (!removed) throw createError({ statusCode : 404, message : '없는 문항입니다.' });

    return { ok : true };
});
