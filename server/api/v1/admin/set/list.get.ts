/**
 * 관리자 시험지 목록
 * @description
 *  - 문제 관리 첫 화면이 부른다. 관리자만. 공개하지 않은 시험지까지 모두 문항 수와 함께 준다
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    return { list : await setStore.listSets() };
});
