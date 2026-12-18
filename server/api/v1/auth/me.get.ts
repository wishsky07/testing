/**
 * 지금 로그인한 계정
 * @description
 *  - 쿠키의 로그인 상태를 읽어 계정(아이디 · 권한)을 알려준다. 로그인하지 않았으면 user 가 null 이다
 *  - 화면 문지기가 처음 한 번 부른다
 * @author ky
 */
export default defineEventHandler(async event => ({ user : await getAuthUser(event) }));
