/**
 * 나의 기록
 * @description
 *  - 나의 기록 · 2027 모의고사 화면이 부른다
 *  - kind(written · practical)로 응시 목록을 거르고, 같은 조건의 통계(buildStats)를 함께 준다
 *  - source=mock2027 이면 2027 기준 모의고사 응시만
 *  - 목록은 최근에 끝낸(또는 저장한) 것부터 500개까지
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const query = getQuery(event);
    const kind = query.kind === 'written' || query.kind === 'practical' ? query.kind : undefined;
    const source = query.source === 'mock2027' ? 'mock2027' : undefined;

    const [ list, stats ] = await Promise.all([
        attemptStore.list(user.username, { kind, source }),
        buildStats(user.username, kind),
    ]);

    return { list, stats };
});
