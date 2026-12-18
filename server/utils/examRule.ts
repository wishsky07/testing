/**
 * 시험 규칙 · 채점
 * @description
 *  - 과목 · 합격 기준 · 시간처럼 시험이 정한 값과, 답을 맞고 틀림으로 가르는 규칙을 한곳에 모은다
 *  - SUBJECTS_2027 — 2027 ~ 2029년 필기 4과목(소프트웨어 개발 · 데이터베이스 구축 · 프로그래밍 언어 활용 · 정보시스템 구축관리). 80문항 · 2시간
 *  - MOCK_POOL — 2027 기준 모의고사가 과목마다 어느 과목의 문항에서 20문항을 고르는지. 「소프트웨어 개발」 은 예전 소프트웨어 설계 · 소프트웨어 개발을 합친 과목이라 두 과목에서 고른다
 *  - examSubject — 응시 안에서 문항이 속하는 과목. 2027 모의고사에서는 소프트웨어 설계 문항도 소프트웨어 개발로 센다
 *  - 합격 기준 — 필기는 과목마다 40점 이상이면서 평균 60점 이상, 실기는 60점 이상. 회차 전체 · 2027 모의고사처럼 시험 한 회분을 다 푼 응시(full_exam)만 합격 여부를 가린다
 *  - timeLimitSec — 실전 모드의 제한 시간. 시험지에 정한 시간이 있으면 그것, 2027 모의고사는 2시간, 나머지는 한 문항에 1분 30초(필기 100문항 2시간 30분과 같은 비율). 연습 모드는 0(제한 없음)
 *  - normalizeShort — 실기 답을 견주기 전에 다듬는다. 전각 · 반각을 맞추고 영문을 소문자로, 띄어쓰기 · 줄바꿈을 모두 지운다
 *  - isCorrect — 객관식은 고른 번호가 정답 번호(모두 정답이면 여러 개) 안에 있는지, 실기는 다듬은 답이 인정 답안 가운데 하나와 같은지. 실기는 본인이 맞음 · 틀림을 고친 값(selfMark)이 있으면 그것을 따른다
 *  - isAnswered — 답을 적었는지. 안 푼 문항은 점수에서는 틀림으로 세지만 오답노트에는 넣지 않는다
 *  - gradeAttempt — 문항마다 맞고 틀림을 가른 뒤 과목별 점수(맞힌 수 ÷ 문항 수 × 100)와 전체 점수 · 합격 여부를 낸다. 점수는 소수 첫째 자리까지
 * @author ky
 */

export const SUBJECTS_2027 = [ '소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리' ];

export const MOCK_POOL : Record<string, string[]> = {
    '소프트웨어 개발' : [ '소프트웨어 설계', '소프트웨어 개발' ],
    '데이터베이스 구축' : [ '데이터베이스 구축' ],
    '프로그래밍 언어 활용' : [ '프로그래밍 언어 활용' ],
    '정보시스템 구축관리' : [ '정보시스템 구축관리' ],
};

export const MOCK_PER_SUBJECT = 20;
export const MOCK_TIME_MIN = 120;

export const PASS_SUBJECT_MIN = 40;
export const PASS_AVERAGE = 60;

export type AttemptSourceType = 'set' | 'mock2027' | 'subject' | 'random' | 'wrong' | 'retry';
export type ExamKindType = 'written' | 'practical';
export type AttemptModeType = 'real' | 'practice';

export type GradeQuestionType = {
    id : string;
    qtype : 'choice' | 'short';
    subject : string;
    answer : number[];
    answerText : string[];
};

export type SubjectScoreType = {
    subject : string;
    correct : number;
    total : number;
    score : number;
};

export type GradeResultType = {
    correct : Record<string, boolean>;
    correctCount : number;
    totalCount : number;
    score : number;
    subjectScores : SubjectScoreType[];
    passed : boolean | null;
};

export const examSubject = (source : AttemptSourceType, subject : string) : string =>
    source === 'mock2027' && subject === '소프트웨어 설계' ? '소프트웨어 개발' : subject;

export const timeLimitSec = (mode : AttemptModeType, count : number, setMinutes? : number | null) : number => {
    if (mode === 'practice') return 0;
    if (setMinutes) return setMinutes * 60;

    return Math.ceil(count * 1.5) * 60;
};

export const normalizeShort = (text : string) : string => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

const round1 = (value : number) : number => Math.round(value * 10) / 10;

export const isAnswered = (qtype : GradeQuestionType['qtype'], mine : unknown) : boolean =>
    qtype === 'choice' ? Number.isInteger(mine) : typeof mine === 'string' && mine.trim() !== '';

export const autoCorrect = (q : GradeQuestionType, mine : unknown) : boolean => {
    if (!isAnswered(q.qtype, mine)) return false;
    if (q.qtype === 'choice') return q.answer.includes(mine as number);

    const typed = normalizeShort(mine as string);

    return q.answerText.some(text => normalizeShort(text) === typed);
};

export const isCorrect = (q : GradeQuestionType, mine : unknown, selfMark? : boolean) : boolean => {
    if (!isAnswered(q.qtype, mine)) return false;
    if (q.qtype === 'short' && typeof selfMark === 'boolean') return selfMark;

    return autoCorrect(q, mine);
};

export const gradeAttempt = (
    questions : GradeQuestionType[],
    answers : Record<string, unknown>,
    selfMarks : Record<string, boolean>,
    subjects : string[],
    kind : ExamKindType,
    fullExam : boolean,
) : GradeResultType => {
    const correct : Record<string, boolean> = {};
    const bySubject = new Map<string, { correct : number; total : number }>();

    for (const subject of subjects) bySubject.set(subject, { correct : 0, total : 0 });

    for (const q of questions) {
        const ok = isCorrect(q, answers[q.id], selfMarks[q.id]);
        correct[q.id] = ok;

        const box = bySubject.get(q.subject) ?? { correct : 0, total : 0 };
        box.total++;
        if (ok) box.correct++;
        bySubject.set(q.subject, box);
    }

    const subjectScores = [ ...bySubject.entries() ]
        .filter(([ , box ]) => box.total > 0)
        .map(([ subject, box ]) => ({ subject, correct : box.correct, total : box.total, score : round1(box.correct / box.total * 100) }));

    const correctCount = Object.values(correct).filter(Boolean).length;
    const totalCount = questions.length;
    const score = totalCount ? round1(correctCount / totalCount * 100) : 0;

    let passed : boolean | null = null;

    if (fullExam) {
        passed = kind === 'written'
            ? score >= PASS_AVERAGE && subjectScores.every(one => one.score >= PASS_SUBJECT_MIN)
            : score >= PASS_AVERAGE;
    }

    return { correct, correctCount, totalCount, score, subjectScores, passed };
};
