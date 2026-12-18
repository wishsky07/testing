/**
 * 시험지 등록 · 수정
 * @description
 *  - 문제 관리 화면의 시험지 등록 · 수정 창이 부른다. 관리자만
 *  - id 가 있으면 고치고 없으면 새로 만든다. 값은 readSetInput 으로 확인한다
 *  - 과목을 줄이거나 이름을 바꾸면 이미 있는 문항의 과목과 맞지 않게 되므로, 문항에 쓰인 과목은 지울 수 없다
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    const body = (await readBody<Record<string, unknown>>(event)) ?? {};
    const input = readSetInput(body);
    const id = body.id ? readId(body.id, '없는 시험지입니다.') : null;

    if (id) {
        const used = [ ...new Set((await setStore.questionsOfSet(id)).map(q => q.subject)) ];
        const missing = used.filter(subject => !input.subjects.includes(subject));

        if (missing.length) throw fail(`문항에 쓰인 과목(${missing.join(' · ')})은 지울 수 없습니다.`);
    }

    return { id : await setStore.saveSet(id, input) };
});
