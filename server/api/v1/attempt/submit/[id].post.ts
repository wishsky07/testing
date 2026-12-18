/**
 * 제출 · 채점
 * @description
 *  - 문제 풀이 화면의 「답안 제출하기」 · 「채점하고 끝내기」 와 제한 시간이 끝났을 때 부른다
 *  - 화면이 마지막 답을 함께 보내면(answers 등) 먼저 저장한 뒤 채점한다. 받은 값은 readAttemptSave 로 다듬는다
 *  - 채점 결과(점수 · 과목별 점수 · 합격 여부)를 남기고 오답노트에 반영한다(attemptStore.submit). 이미 채점한 응시면 409
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const found = await attemptStore.find(user.username, String(getRouterParam(event, 'id') ?? ''));

    if (!found) throw createError({ statusCode : 404, message : '없는 응시 기록입니다.' });
    if (found.status === 'done') throw createError({ statusCode : 409, message : '이미 채점한 시험입니다.' });

    const body = (await readBody<AttemptSaveBodyType>(event)) ?? {};

    if (body.answers) await attemptStore.save(user.username, found.id, readAttemptSave(found.questionIds, body));

    const attempt = await attemptStore.find(user.username, found.id);
    const grade = await attemptStore.submit(user.username, attempt!);

    return { id : found.id, score : grade.score, passed : grade.passed };
});
