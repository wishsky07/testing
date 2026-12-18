/**
 * 시험지 목록
 * @description
 *  - 필기 기출 · 실기 연습 화면이 부른다. kind(written · practical)로 거른다. 비우면 전부
 *  - 공개한 시험지만, 나의 최고 점수 · 최근에 다 푼 날 · 풀던 응시를 붙여 준다(listSetsWithProgress)
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const kind = getQuery(event).kind;

    return { list : await listSetsWithProgress(user.username, kind === 'written' || kind === 'practical' ? kind : undefined) };
});
