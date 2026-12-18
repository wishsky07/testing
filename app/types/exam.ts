/**
 * 시험 화면 자료 모양
 * @description
 *  - AuthUserType — 로그인한 계정(아이디 · 권한 admin · user)
 *  - ExamKindType — 필기(written) · 실기(practical). ExamModeType — 실전(real : 제한 시간 · 제출 후 채점) · 연습(practice : 한 문제씩 바로 채점)
 *  - ExamSourceType — 응시를 만든 방법(시험지 그대로 set · 2027 기준 모의고사 mock2027 · 과목별 subject · 랜덤 random · 오답 다시 풀기 wrong · 같은 문제 다시 풀기 retry)
 *  - SyllabusType — 출제기준(2019년 이전 old · 2020년 기준 5과목 2020 · 2027년 기준 4과목 2027)
 *  - SetListRowType — 시험지 목록 한 줄(문항 수 · 나의 최고 점수와 그때 합격 여부 · 최근에 다 푼 날 · 풀던 응시 doing)
 *  - AttemptListRowType — 응시 목록 한 줄(나의 기록 · 2027 모의고사 · 이어서 풀기 카드)
 *  - StatsType — 학습 통계(응시 횟수 · 이번 주 · 최근 10회 평균 · 최고 점수 · 점수 추이 · 과목별 정답률)
 *  - HomeType — 첫 화면이 한 번에 받는 값(이어서 풀기 · 기출 문항 수 · 통계 · 오답노트 · 시험지 · 모의고사)
 *  - AttemptType · AttemptQuestionType — 문제 풀이 · 채점 결과 화면의 응시 하나와 문항. 실전 모드로 푸는 중이면 정답 · 해설(answer · answerText · explanation)이 없다
 *  - WrongRowType — 오답노트 한 문항(문제 · 보기 · 정답 · 해설 · 내 답 · 틀린 횟수 · 다시 맞힌 횟수 · 메모)
 *  - StartRequestType — 풀기 시작 창구에 보내는 값. StartTargetType — 풀기 방법 선택 창에 넘기는 값(이름 · 설명 · 문항 수 · 제한 시간 · 풀던 응시 · 고를 수 있는 모드)
 * @author ky
 */

export type AuthRoleType = 'admin' | 'user';

export type AuthUserType = {
    username : string;
    role : AuthRoleType;
};

export type ExamKindType = 'written' | 'practical';
export type ExamModeType = 'real' | 'practice';
export type ExamSourceType = 'set' | 'mock2027' | 'subject' | 'random' | 'wrong' | 'retry';
export type SyllabusType = 'old' | '2020' | '2027';

export type SubjectScoreType = {
    subject : string;
    correct : number;
    total : number;
    score : number;
};

export type SetDoingType = {
    id : string;
    answered : number;
    total : number;
    mode : ExamModeType;
};

export type SetListRowType = {
    id : string;
    kind : ExamKindType;
    category : 'past' | 'practice';
    title : string;
    examDate : string | null;
    syllabus : SyllabusType;
    subjects : string[];
    count : number;
    timeLimitMin : number;
    best : number | null;
    bestPassed : boolean | null;
    lastAt : string | null;
    doing : SetDoingType | null;
};

export type AttemptListRowType = {
    id : string;
    setId : string | null;
    title : string;
    kind : ExamKindType;
    mode : ExamModeType;
    source : ExamSourceType;
    fullExam : boolean;
    status : 'doing' | 'done';
    total : number;
    answered : number;
    score : number | null;
    correctCount : number | null;
    passed : boolean | null;
    elapsedSec : number;
    timeLimitSec : number;
    startedAt : string;
    finishedAt : string | null;
};

export type StatsType = {
    count : number;
    thisWeek : number;
    average : number | null;
    best : { score : number; title : string } | null;
    trend : { day : string; score : number; title : string }[];
    subjectRates : { subject : string; correct : number; total : number; rate : number }[];
};

export type RecentWrongType = {
    questionId : string;
    origin : string;
    subject : string;
    kind : ExamKindType;
    text : string;
    wrongCount : number;
};

export type HomeType = {
    resume : AttemptListRowType | null;
    totals : { pastQuestions : number; pastSets : number; firstYear : number | null; lastYear : number | null };
    stats : StatsType;
    wrong : { active : number; resolved : number; recent : RecentWrongType[] };
    sets : SetListRowType[];
    mocks : AttemptListRowType[];
};

export type AttemptQuestionType = {
    id : string;
    no : number;
    origin : string;
    subject : string;
    subjectNo : number;
    qtype : 'choice' | 'short';
    body : string;
    choices : string[];
    answer? : number[];
    answerText? : string[];
    explanation? : string;
    explanationSource? : string;
    memo? : string;
    inNote? : boolean;
    correct? : boolean;
    autoCorrect? : boolean;
};

export type AttemptType = {
    id : string;
    setId : string | null;
    title : string;
    kind : ExamKindType;
    mode : ExamModeType;
    source : ExamSourceType;
    fullExam : boolean;
    status : 'doing' | 'done';
    subjects : string[];
    answers : Record<string, number | string>;
    flags : string[];
    selfMarks : Record<string, boolean>;
    timeLimitSec : number;
    elapsedSec : number;
    remainSec : number | null;
    currentNo : number;
    score : number | null;
    correctCount : number | null;
    totalCount : number | null;
    subjectScores : SubjectScoreType[] | null;
    passed : boolean | null;
    startedAt : string;
    finishedAt : string | null;
    questions : AttemptQuestionType[];
};

export type WrongRowType = {
    questionId : string;
    setId : string;
    setTitle : string;
    kind : ExamKindType;
    no : number;
    subject : string;
    qtype : 'choice' | 'short';
    body : string;
    choices : string[];
    answer : number[];
    answerText : string[];
    explanation : string;
    explanationSource : string;
    lastAnswer : number | string | null;
    wrongCount : number;
    rightCount : number;
    resolved : boolean;
    memo : string;
    lastWrongAt : string;
};

export type StartRequestType = {
    type : ExamSourceType;
    setId? : string;
    subject? : string;
    count? : number;
    kind? : ExamKindType;
    attemptId? : string;
    onlyWrong? : boolean;
};

export type StartTargetType = {
    request : StartRequestType;
    title : string;
    desc : string;
    count : number;
    timeLimitMin : number | null;
    kind : ExamKindType;
    doing? : SetDoingType | null;
    modes? : ExamModeType[];
};
