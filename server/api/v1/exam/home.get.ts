/**
 * 첫 화면 한 번에 받기
 * @description
 *  - 첫 화면이 부른다. 영역마다 따로 부르지 않게 한 번에 묶어 준다
 *  - resume : 가장 최근에 풀던 응시(「이어서 풀기」 카드). 없으면 null
 *  - totals : 공개한 시험지의 필기 기출 문항 수 · 회차 수 · 실기 시험지 수
 *  - stats : 필기 통계(응시 횟수 · 이번 주 · 최근 10회 평균 · 최고 점수 · 점수 추이 · 과목별 정답률, buildStats)
 *  - wrong : 오답노트 수(다시 풀 문제 · 다시 맞힘)와 최근 오답 4개(문제는 한 줄 글로)
 *  - sets : 필기 · 실기 시험지 목록(나의 최고 점수 · 풀던 응시 포함)
 *  - mocks : 2027 기준 모의고사 응시 목록
 * @author ky
 */
export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const owner = user.username;

    const [ resume, stats, counts, recent, sets, mocks ] = await Promise.all([
        attemptStore.latestDoing(owner),
        buildStats(owner, 'written'),
        wrongStore.counts(owner),
        wrongStore.recent(owner, 4),
        listSetsWithProgress(owner),
        attemptStore.list(owner, { source : 'mock2027' }),
    ]);

    const written = sets.filter(one => one.kind === 'written');
    const past = written.filter(one => one.category === 'past');

    return {
        resume,
        totals : {
            pastQuestions : past.reduce((sum, one) => sum + one.count, 0),
            pastSets : past.length,
            firstYear : past.reduce<number | null>((min, one) => {
                const year = Number(one.examDate?.slice(0, 4));

                return year && (min === null || year < min) ? year : min;
            }, null),
            lastYear : past.reduce<number | null>((max, one) => {
                const year = Number(one.examDate?.slice(0, 4));

                return year && (max === null || year > max) ? year : max;
            }, null),
        },
        stats,
        wrong : {
            active : counts.active,
            resolved : counts.resolved,
            recent : recent.map(one => ({
                questionId : one.questionId,
                origin : `${one.setTitle} ${one.no}번`,
                subject : one.subject,
                kind : one.kind,
                text : toPlain(one.body),
                wrongCount : one.wrongCount,
            })),
        },
        sets,
        mocks,
    };
});
