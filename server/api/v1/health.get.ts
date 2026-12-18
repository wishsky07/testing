/**
 * 서버 · DB 상태 확인
 * @description
 *  - 로그인 없이 부른다. DB 에 가장 가벼운 조회(SELECT 1)를 한 번 보내고 { ok : true } 를 돌려준다
 *  - GitHub Actions 의 keepalive 가 매일 불러 무료 플랜 Supabase 가 쉬는 상태로 바뀌지 않게 한다
 *  - DB 에 닿지 않으면 503 과 한글 사유를 돌려준다. 그 밖의 정보(계정 · 시험 수)는 주지 않는다
 * @author ky
 */
export default defineEventHandler(async () => {
    try {
        await useDb().query('SELECT 1');
    } catch {
        throw createError({ statusCode : 503, message : '데이터베이스에 연결할 수 없습니다.' });
    }

    return { ok : true };
});
