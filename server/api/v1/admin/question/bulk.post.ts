/**
 * 문항 일괄 등록
 * @description
 *  - 일괄 등록 화면이 엑셀에서 읽은 줄들(rows)을 보낸다. 관리자만. 한 번에 500문항까지
 *  - 줄마다 readQuestionInput 으로 확인하고, 잘못된 줄이 하나라도 있으면 「N번째 줄 : 이유」 로 알리고 아무것도 넣지 않는다
 *  - 같은 번호가 두 번 나오면 알린다. 이미 있는 번호의 문항은 새 값으로 고친다(upsert)
 * @author ky
 */
export default defineEventHandler(async event => {
    await requireAdmin(event);

    const body = (await readBody<{ setId? : string; rows? : Record<string, unknown>[] }>(event)) ?? {};
    const set = await setStore.findSet(String(body.setId ?? ''));

    if (!set) throw createError({ statusCode : 404, message : '없는 시험지입니다.' });

    const rows = Array.isArray(body.rows) ? body.rows : [];

    if (!rows.length) throw fail('등록할 문항이 없습니다.');
    if (rows.length > 500) throw fail('한 번에 500문항까지 등록할 수 있습니다.');

    const list = rows.map((row, index) => readQuestionInput(row ?? {}, set.subjects, `${index + 1}번째 줄`));
    const seen = new Set<number>();

    for (const [ index, one ] of list.entries()) {
        if (seen.has(one.no)) throw fail(`${index + 1}번째 줄 : ${one.no}번이 두 번 들어 있습니다.`);
        seen.add(one.no);
    }

    return { count : await setStore.upsertQuestions(set.id, list) };
});
