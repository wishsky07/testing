/**
 * 오답노트 목록
 * @description
 *  - 오답노트 화면이 부른다. 이 계정의 오답노트 전체를 최근에 틀린 것부터 준다(문제 · 보기 · 정답 · 해설 · 내 답 · 틀린 횟수 · 메모)
 *  - 거르기(필기 · 실기 · 과목 · 다시 풀 문제 · 다시 맞힘)는 화면에서 한다
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);

    return { list : await wrongStore.list(user.username) };
});
