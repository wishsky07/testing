/**
 * 관리자 시험지 하나와 문항
 * @description
 *  - 문항 관리 화면이 부른다. 관리자만. 없으면 404
 *  - 문항은 번호 순서대로, 문제 · 보기는 저장된 그대로(그림은 {{img}}/ 주소) 준다. 화면이 미리 보기를 그릴 때 그림 주소로 바꾼다
 *  - imageBase — {{img}} 를 바꿀 그림 창구 주소
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    const set = await setStore.findSet(String(getRouterParam(event, 'id') ?? ''));

    if (!set) throw createError({ statusCode : 404, message : '없는 시험지입니다.' });

    return { set, questions : await setStore.questionsOfSet(set.id), imageBase : IMAGE_BASE };
});
