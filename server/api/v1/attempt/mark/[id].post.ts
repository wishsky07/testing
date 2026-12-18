/**
 * 실기 맞음 · 틀림 고치기
 * @description
 *  - 채점 결과 화면에서 실기 답을 본인이 맞음 · 틀림으로 고칠 때 부른다(띄어쓰기 · 표기가 달라 자동 채점이 틀렸을 때)
 *  - 다 푼 응시의 주관식 문항만 고칠 수 있다. 다시 채점해 점수를 돌려주고 오답노트에 반영한다(attemptStore.mark)
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const attempt = await attemptStore.find(user.username, String(getRouterParam(event, 'id') ?? ''));

    if (!attempt) throw createError({ statusCode : 404, message : '없는 응시 기록입니다.' });
    if (attempt.status !== 'done') throw fail('채점을 마친 뒤에 고칠 수 있습니다.');

    const body = (await readBody<{ questionId? : string; correct? : boolean }>(event)) ?? {};
    const questionId = String(body.questionId ?? '');

    if (!attempt.questionIds.includes(questionId)) throw createError({ statusCode : 404, message : '없는 문항입니다.' });
    if (typeof body.correct !== 'boolean') throw fail('맞음 또는 틀림을 선택해 주세요.');

    const question = await setStore.findQuestion(questionId);

    if (!question || question.qtype !== 'short') throw fail('주관식 문항만 고칠 수 있습니다.');

    const grade = await attemptStore.mark(user.username, attempt, questionId, body.correct);

    return { score : grade.score, correctCount : grade.correctCount, passed : grade.passed, subjectScores : grade.subjectScores };
});
