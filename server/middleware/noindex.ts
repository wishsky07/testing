/**
 * 검색 수집 막기
 * @description
 *  - 모든 응답에 X-Robots-Tag 를 달아 검색 사이트가 화면 · 그림을 모으거나 보여 주지 못하게 한다
 *  - 기출 문제는 개인 공부용으로만 두기 때문이다. robots.txt 와 화면 머리(meta robots)에서도 같은 뜻으로 막는다
 * @author ky
 */
export default defineEventHandler(event => {
    setHeader(event, 'X-Robots-Tag', 'noindex, nofollow, noarchive, noimageindex, nosnippet');
});
