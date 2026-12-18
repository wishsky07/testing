/**
 * 다시 맞힘 · 다시 풀 문제로 바꾸기
 * @description
 *  - 오답노트 화면에서 문항을 「다시 맞힘」(resolved = true) 또는 「다시 풀 문제」(false)로 바꾼다. 오답노트에 없는 문항이면 404
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const body = (await readBody<{ questionId? : string; resolved? : boolean }>(event)) ?? {};
    const questionId = readId(body.questionId, '오답노트에 없는 문항입니다.');

    if (typeof body.resolved !== 'boolean') throw fail('바꿀 상태를 선택해 주세요.');

    const saved = await wrongStore.setResolved(user.username, questionId, body.resolved);

    if (!saved) throw createError({ statusCode : 404, message : '오답노트에 없는 문항입니다.' });

    return { ok : true };
});
