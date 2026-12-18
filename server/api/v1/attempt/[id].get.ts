/**
 * 응시 하나
 * @description
 *  - 문제 풀이 · 채점 결과 화면이 부른다. 다른 계정의 응시거나 없으면 404
 *  - 문항 · 답 · 남은 시간 · 점수를 화면용 모양으로 준다(attemptView). 실전 모드로 풀고 있으면 정답 · 해설은 넣지 않는다
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const attempt = await attemptStore.find(user.username, String(getRouterParam(event, 'id') ?? ''));

    if (!attempt) throw createError({ statusCode : 404, message : '없는 응시 기록입니다.' });

    return { attempt : await attemptView(user.username, attempt) };
});
