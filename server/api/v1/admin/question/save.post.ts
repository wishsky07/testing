/**
 * 문항 등록 · 수정
 * @description
 *  - 문항 관리 화면의 문항 등록 · 수정 창이 부른다. 관리자만
 *  - setId 의 시험지에 넣는다. id 가 있으면 고치고 없으면 새로 만든다. 값은 readQuestionInput 으로 확인한다(과목은 그 시험지의 과목 가운데 하나)
 *  - 같은 시험지에 같은 번호가 있으면 409
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    const body = (await readBody<Record<string, unknown>>(event)) ?? {};
    const set = await setStore.findSet(String(body.setId ?? ''));

    if (!set) throw createError({ statusCode : 404, message : '없는 시험지입니다.' });

    const input = readQuestionInput(body, set.subjects);
    const id = body.id ? readId(body.id, '없는 문항입니다.') : null;

    return { id : await setStore.saveQuestion(set.id, id, input) };
});
