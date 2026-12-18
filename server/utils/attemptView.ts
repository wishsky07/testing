/**
 * 응시 화면에 보낼 값 만들기
 * @description
 *  - 문제 풀이 · 채점 결과 화면이 부르는 응시 하나를 화면용 모양으로 바꾼다
 *  - 문항은 응시의 문항 순서대로 1번부터 다시 번호(no)를 매기고, 원래 어느 시험지 몇 번인지(origin)와 응시 안 과목(subject · subjectNo)을 붙인다
 *  - 문제 · 보기 HTML 의 그림 주소는 그림 창구 주소로 바꾼다(toView)
 *  - 실전 모드로 풀고 있는 응시에는 정답 · 해설을 넣지 않는다. 연습 모드(바로 채점)와 다 푼 응시에는 정답 · 인정 답안 · 해설 · 오답노트 메모를 넣는다
 *  - 다 푼 응시에는 문항마다 맞음 여부(correct)와 실기 자동 채점 값(autoCorrect)도 넣는다. 실기는 본인이 고친 값(selfMarks)이 맞음 여부에 반영된다
 *  - 남은 시간(remainSec)은 제한 시간에서 흐른 시간을 뺀 값이다. 제한이 없으면(연습 모드) null
 * @author ky
 */

export type AttemptQuestionViewType = {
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

export type AttemptViewType = {
    id : string;
    setId : string | null;
    title : string;
    kind : ExamKindType;
    mode : AttemptModeType;
    source : AttemptSourceType;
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
    questions : AttemptQuestionViewType[];
};

export const attemptView = async (owner : string, attempt : AttemptRowType) : Promise<AttemptViewType> => {
    const rows = await setStore.questionsByIds(attempt.questionIds);
    const reveal = attempt.status === 'done' || attempt.mode === 'practice';

    const notes = new Map<string, string>();

    if (reveal && rows.length) {
        const { rows : memoRows } = await useDb().query<{ question_id : string; memo : string }>(
            'SELECT question_id, memo FROM exam_wrong_notes WHERE owner = $1 AND question_id = ANY($2::uuid[])',
            [ owner, rows.map(row => row.id) ],
        );
        for (const row of memoRows) notes.set(row.question_id, row.memo);
    }

    const questions = rows.map((row, index) : AttemptQuestionViewType => {
        const subject = examSubject(attempt.source, row.subject);
        const view : AttemptQuestionViewType = {
            id : row.id,
            no : index + 1,
            origin : `${row.setTitle} ${row.no}번`,
            subject,
            subjectNo : Math.max(1, attempt.subjects.indexOf(subject) + 1),
            qtype : row.qtype,
            body : toView(row.body),
            choices : row.choices.map(toView),
        };

        if (reveal) {
            view.answer = row.answer;
            view.answerText = row.answerText;
            view.explanation = row.explanation;
            view.explanationSource = row.explanationSource;
            view.memo = notes.get(row.id) ?? '';
            view.inNote = notes.has(row.id);
        }

        if (attempt.status === 'done') {
            const grade = { id : row.id, qtype : row.qtype, subject, answer : row.answer, answerText : row.answerText };
            view.autoCorrect = autoCorrect(grade, attempt.answers[row.id]);
            view.correct = isCorrect(grade, attempt.answers[row.id], attempt.selfMarks[row.id]);
        }

        return view;
    });

    return {
        id : attempt.id,
        setId : attempt.setId,
        title : attempt.title,
        kind : attempt.kind,
        mode : attempt.mode,
        source : attempt.source,
        fullExam : attempt.fullExam,
        status : attempt.status,
        subjects : attempt.subjects,
        answers : attempt.answers,
        flags : attempt.flags,
        selfMarks : attempt.selfMarks,
        timeLimitSec : attempt.timeLimitSec,
        elapsedSec : attempt.elapsedSec,
        remainSec : attempt.timeLimitSec ? Math.max(0, attempt.timeLimitSec - attempt.elapsedSec) : null,
        currentNo : attempt.currentNo,
        score : attempt.score,
        correctCount : attempt.correctCount,
        totalCount : attempt.totalCount,
        subjectScores : attempt.subjectScores,
        passed : attempt.passed,
        startedAt : attempt.startedAt,
        finishedAt : attempt.finishedAt,
        questions,
    };
};
