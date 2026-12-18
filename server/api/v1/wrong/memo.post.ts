/**
 * 오답 메모 저장
 * @description
 *  - 오답노트 · 채점 결과 · 연습 모드 화면의 「내 메모」 를 저장한다. 2,000자까지. 비우면 메모를 지운다
 *  - 오답노트에 없는 문항이면 404
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const body = (await readBody<{ questionId? : string; memo? : string }>(event)) ?? {};
    const questionId = readId(body.questionId, '오답노트에 없는 문항입니다.');
    const memo = readText(body.memo ?? '', '메모', 2000, false);

    const saved = await wrongStore.saveMemo(user.username, questionId, memo);

    if (!saved) throw createError({ statusCode : 404, message : '오답노트에 없는 문항입니다.' });

    return { ok : true };
});
