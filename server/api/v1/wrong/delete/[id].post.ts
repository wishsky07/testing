/**
 * 오답노트에서 빼기
 * @description
 *  - 주소의 번호는 문항 id 다. 이 계정의 오답노트에서 그 문항을 뺀다. 없으면 404
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const questionId = readId(getRouterParam(event, 'id'), '오답노트에 없는 문항입니다.');
    const removed = await wrongStore.remove(user.username, questionId);

    if (!removed) throw createError({ statusCode : 404, message : '오답노트에 없는 문항입니다.' });

    return { ok : true };
});
