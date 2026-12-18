/**
 * 시험지 삭제
 * @description
 *  - 관리자만. 시험지와 그 문항, 그 문항의 오답노트가 함께 지워진다. 응시 기록은 남지만 지운 문항은 결과에서 빠진다. 없으면 404
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    const removed = await setStore.deleteSet(readId(getRouterParam(event, 'id'), '없는 시험지입니다.'));

    if (!removed) throw createError({ statusCode : 404, message : '없는 시험지입니다.' });

    return { ok : true };
});
