/**
 * 풀이 저장
 * @description
 *  - 문제 풀이 화면이 답을 고를 때 · 일정 시간마다 · 화면을 떠날 때 부른다
 *  - 답(answers — 문항 id : 고른 번호 또는 적은 답) · 표시해 둔 문항(flags) · 실기 맞음/틀림 고침(selfMarks) · 흐른 시간(elapsedSec) · 보던 번호(currentNo)를 저장한다.
 *    받은 값은 readAttemptSave 로 다듬는다
 *  - 흐른 시간은 줄어들지 않게 저장한다(늦게 도착한 저장이 시간을 되돌리지 않게)
 *  - 이미 채점한 응시면 409 로 알린다
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const attempt = await attemptStore.find(user.username, String(getRouterParam(event, 'id') ?? ''));

    if (!attempt) throw createError({ statusCode : 404, message : '없는 응시 기록입니다.' });
    if (attempt.status === 'done') throw createError({ statusCode : 409, message : '이미 채점한 시험입니다.' });

    const input = readAttemptSave(attempt.questionIds, (await readBody<AttemptSaveBodyType>(event)) ?? {});
    const saved = await attemptStore.save(user.username, attempt.id, input);

    if (!saved) throw createError({ statusCode : 409, message : '이미 채점한 시험입니다.' });

    return { ok : true };
});
