/**
 * 비밀번호 변경
 * @description
 *  - 지금 비밀번호가 맞을 때만 새 비밀번호(8 ~ 64자)로 바꾼다. 로그인 상태는 그대로 둔다
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const body = await readBody<{ current? : string; next? : string }>(event);

    const current = String(body?.current ?? '');
    const next = String(body?.next ?? '');

    if (!current) throw fail('지금 비밀번호를 입력해 주세요.');
    if (next.length < 8 || next.length > 64) throw fail('새 비밀번호는 8 ~ 64자로 입력해 주세요.');

    const ok = await accountStore.changePassword(user.username, current, next);

    if (!ok) throw fail('지금 비밀번호가 올바르지 않습니다.');

    return { ok : true };
});
