/**
 * 학습 현황 · 시험지 목록 묶기
 * @description
 *  - 첫 화면 · 시험지 목록 · 나의 기록 화면에 보낼 값을 여러 표에서 모아 만든다
 *  - listSetsWithProgress — 시험지 목록에 나의 최고 점수(그때 합격 여부) · 최근에 다 푼 날 · 풀던 응시(푼 수 · 전체 · 모드)를 붙인다. 공개한 시험지만
 *  - buildStats — 다 푼 응시로 통계를 낸다. kind(필기 · 실기)를 주면 그 응시만 본다
 *    - count : 다 푼 횟수, thisWeek : 이번 주(월요일부터, 한국 시간) 다 푼 횟수
 *    - average : 최근 10회 평균 점수, best : 가장 높은 점수와 그 응시 이름
 *    - trend : 최근 10회 점수(날짜 MM.DD · 점수 · 이름). 점수 추이 그래프가 쓴다
 *    - subjectRates : 과목별 정답률(맞힌 수 ÷ 푼 문항 수). 2020년 기준 5과목 순서를 먼저 두고 그 밖의 과목(2019년 이전 기준 · 실기 유형)은 뒤에 붙인다
 * @author ky
 */

const SUBJECT_ORDER = [ '소프트웨어 설계', '소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리' ];

export type SetListRowType = {
    id : string;
    kind : SetKindType;
    category : SetCategoryType;
    title : string;
    examDate : string | null;
    syllabus : SyllabusType;
    subjects : string[];
    count : number;
    timeLimitMin : number;
    best : number | null;
    bestPassed : boolean | null;
    lastAt : string | null;
    doing : { id : string; answered : number; total : number; mode : AttemptModeType } | null;
};

export type StatsType = {
    count : number;
    thisWeek : number;
    average : number | null;
    best : { score : number; title : string } | null;
    trend : { day : string; score : number; title : string }[];
    subjectRates : { subject : string; correct : number; total : number; rate : number }[];
};

export const listSetsWithProgress = async (owner : string, kind? : SetKindType) : Promise<SetListRowType[]> => {
    const [ sets, progress ] = await Promise.all([ setStore.listSets({ kind, openOnly : true }), attemptStore.progressBySet(owner) ]);

    return sets.map(set => {
        const mine = progress.get(set.id);

        return {
            id : set.id,
            kind : set.kind,
            category : set.category,
            title : set.title,
            examDate : set.examDate,
            syllabus : set.syllabus,
            subjects : set.subjects,
            count : set.count,
            timeLimitMin : set.timeLimitMin,
            best : mine?.best ?? null,
            bestPassed : mine?.bestPassed ?? null,
            lastAt : mine?.lastAt ?? null,
            doing : mine?.doing ?? null,
        };
    });
};

const weekStart = () : string => {
    const kst = new Date(Date.now() + 9 * 3600 * 1000);
    const back = (kst.getUTCDay() + 6) % 7;

    return new Date(kst.getTime() - back * 86400 * 1000).toISOString().slice(0, 10);
};

export const buildStats = async (owner : string, kind? : ExamKindType) : Promise<StatsType> => {
    const done = (await attemptStore.doneForStats(owner)).filter(one => !kind || one.kind === kind);
    const monday = weekStart();
    const last = done.slice(-10);

    const best = done.reduce<{ score : number; title : string } | null>(
        (top, one) => (!top || one.score > top.score ? { score : one.score, title : one.title } : top),
        null,
    );

    const rates = new Map<string, { correct : number; total : number }>();

    for (const one of done) {
        for (const subject of one.subjectScores) {
            const box = rates.get(subject.subject) ?? { correct : 0, total : 0 };
            box.correct += subject.correct;
            box.total += subject.total;
            rates.set(subject.subject, box);
        }
    }

    const order = (name : string) => {
        const index = SUBJECT_ORDER.indexOf(name);

        return index < 0 ? 100 : index;
    };

    return {
        count : done.length,
        thisWeek : done.filter(one => one.finishedAt.slice(0, 10) >= monday).length,
        average : last.length ? Math.round(last.reduce((sum, one) => sum + one.score, 0) / last.length * 10) / 10 : null,
        best,
        trend : last.map(one => ({ day : one.finishedDay, score : one.score, title : one.title })),
        subjectRates : [ ...rates.entries() ]
            .filter(([ , box ]) => box.total > 0)
            .sort((a, b) => order(a[0]) - order(b[0]) || a[0].localeCompare(b[0], 'ko'))
            .map(([ subject, box ]) => ({ subject, correct : box.correct, total : box.total, rate : Math.round(box.correct / box.total * 100) })),
    };
};
