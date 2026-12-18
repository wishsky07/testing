import type { PoolClient } from 'pg';

/**
 * 응시 다루기
 * @description
 *  - exam_attempts(응시) 표를 읽고 쓴다. 모든 응시는 계정(owner)별로 나뉘고, 다른 계정의 응시는 없는 것으로 본다
 *  - 응시는 문항 id 목록(question_ids)을 들고 있다. 회차 그대로 · 2027 기준 모의고사 · 과목별 · 랜덤 · 오답 다시 풀기 · 같은 문제 다시 풀기 모두 같은 방식이다
 *  - create — 새 응시. findDoingForSet — 그 시험지를 풀던 응시(가장 최근). dropDoingForSet — 처음부터 다시 풀 때 풀던 응시를 지운다
 *  - find — 하나. 없거나 다른 계정 것이면 null
 *  - save — 풀던 응시의 답 · 표시 · 실기 맞음/틀림 고침 · 흐른 시간 · 보던 번호를 저장한다. 다 푼(done) 응시는 고치지 않는다
 *  - submit — 채점한다(gradeAttempt). 점수 · 과목별 점수 · 합격 여부를 남기고 다 푼 상태로 바꾼 뒤 오답노트에 반영한다(applyWrongNotes). 한 묶음(트랜잭션)으로 처리한다
 *  - applyWrongNotes — 답을 적고 틀린 문항은 오답노트에 담거나 틀린 횟수를 하나 올리고 「다시 풀 문제」 로 되돌린다.
 *    맞힌 문항이 이미 오답노트에 있으면 맞힌 횟수를 올리고 「다시 맞힘」 으로 바꾼다. 안 푼 문항은 건드리지 않는다
 *  - mark — 다 푼 실기 응시에서 본인이 맞음 · 틀림을 고친다. 다시 채점하고, 맞음이면 오답노트의 그 문항을 「다시 맞힘」 으로, 틀림이면 오답노트에 담는다
 *  - list — 응시 목록(나의 기록). 무거운 답 목록은 빼고 푼 수(answered)만 센다
 *  - remove — 응시를 지운다. 오답노트는 그대로 둔다
 *  - progressBySet — 시험지별 나의 최고 점수(그때의 합격 여부) · 최근에 다 푼 날 · 풀던 응시. 시험지 목록이 쓴다. 회차를 그대로 푼 응시(source = set)만 센다
 *  - doneForStats — 다 푼 응시의 점수 · 과목별 점수(첫 화면 · 나의 기록 통계)
 *  - latestDoing — 가장 최근에 풀던 응시(첫 화면 「이어서 풀기」)
 *  - countMock — 지금까지 만든 2027 모의고사 수(새 모의고사의 회차 이름)
 * @author ky
 */

export type AttemptRowType = {
    id : string;
    setId : string | null;
    title : string;
    kind : ExamKindType;
    mode : AttemptModeType;
    source : AttemptSourceType;
    fullExam : boolean;
    status : 'doing' | 'done';
    questionIds : string[];
    subjects : string[];
    answers : Record<string, number | string>;
    flags : string[];
    selfMarks : Record<string, boolean>;
    timeLimitSec : number;
    elapsedSec : number;
    currentNo : number;
    score : number | null;
    correctCount : number | null;
    totalCount : number | null;
    subjectScores : SubjectScoreType[] | null;
    passed : boolean | null;
    startedAt : string;
    finishedAt : string | null;
};

export type AttemptListRowType = {
    id : string;
    setId : string | null;
    title : string;
    kind : ExamKindType;
    mode : AttemptModeType;
    source : AttemptSourceType;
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

export type AttemptCreateType = {
    setId : string | null;
    title : string;
    kind : ExamKindType;
    mode : AttemptModeType;
    source : AttemptSourceType;
    fullExam : boolean;
    questionIds : string[];
    subjects : string[];
    timeLimitSec : number;
};

export type AttemptSaveType = {
    answers : Record<string, number | string>;
    flags : string[];
    selfMarks : Record<string, boolean>;
    elapsedSec : number;
    currentNo : number;
};

type AttemptDbRowType = {
    id : string; set_id : string | null; title : string; kind : ExamKindType; mode : AttemptModeType; source : AttemptSourceType;
    full_exam : boolean; status : 'doing' | 'done'; question_ids : string[]; subjects : string[];
    answers : Record<string, number | string>; flags : string[]; self_marks : Record<string, boolean>;
    time_limit_sec : number; elapsed_sec : number; current_no : number; score : string | null; correct_count : number | null;
    total_count : number | null; subject_scores : SubjectScoreType[] | null; passed : boolean | null; started_at : string; finished_at : string | null;
};

const SELECT = `
    SELECT id, set_id, title, kind, mode, source, full_exam, status, question_ids, subjects, answers, flags, self_marks,
           time_limit_sec, elapsed_sec, current_no, score, correct_count, total_count, subject_scores, passed,
           to_char(started_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS started_at,
           to_char(finished_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS finished_at
      FROM exam_attempts`;

const toRow = (row : AttemptDbRowType) : AttemptRowType => ({
    id : row.id,
    setId : row.set_id,
    title : row.title,
    kind : row.kind,
    mode : row.mode,
    source : row.source,
    fullExam : row.full_exam,
    status : row.status,
    questionIds : row.question_ids,
    subjects : row.subjects,
    answers : row.answers ?? {},
    flags : row.flags ?? [],
    selfMarks : row.self_marks ?? {},
    timeLimitSec : row.time_limit_sec,
    elapsedSec : row.elapsed_sec,
    currentNo : row.current_no,
    score : row.score === null ? null : Number(row.score),
    correctCount : row.correct_count,
    totalCount : row.total_count,
    subjectScores : row.subject_scores,
    passed : row.passed,
    startedAt : row.started_at,
    finishedAt : row.finished_at,
});

const gradeQuestions = async (attempt : AttemptRowType) : Promise<GradeQuestionType[]> => {
    const questions = await setStore.questionsByIds(attempt.questionIds);

    return questions.map(q => ({
        id : q.id,
        qtype : q.qtype,
        subject : examSubject(attempt.source, q.subject),
        answer : q.answer,
        answerText : q.answerText,
    }));
};

const writeGrade = async (client : PoolClient, id : string, grade : GradeResultType, finish : boolean) => {
    await client.query(
        `UPDATE exam_attempts
            SET score = $2, correct_count = $3, total_count = $4, subject_scores = $5, passed = $6,
                status = 'done', finished_at = CASE WHEN $7::boolean THEN now() ELSE finished_at END, updated_at = now()
          WHERE id = $1`,
        [ id, grade.score, grade.correctCount, grade.totalCount, JSON.stringify(grade.subjectScores), grade.passed, finish ],
    );
};

const addWrong = async (client : PoolClient, owner : string, items : { qid : string; ans : unknown }[]) => {
    if (!items.length) return;

    await client.query(
        `INSERT INTO exam_wrong_notes (owner, question_id, last_answer)
         SELECT $1, u.qid, u.ans FROM jsonb_to_recordset($2::jsonb) AS u(qid uuid, ans jsonb)
         ON CONFLICT (owner, question_id) DO UPDATE SET
           wrong_count = exam_wrong_notes.wrong_count + 1, last_answer = excluded.last_answer, resolved = false,
           last_wrong_at = now(), updated_at = now()`,
        [ owner, JSON.stringify(items) ],
    );
};

const addRight = async (client : PoolClient, owner : string, ids : string[]) => {
    if (!ids.length) return;

    await client.query(
        `UPDATE exam_wrong_notes SET right_count = right_count + 1, resolved = true, updated_at = now()
          WHERE owner = $1 AND question_id = ANY($2::uuid[])`,
        [ owner, ids ],
    );
};

const applyWrongNotes = async (client : PoolClient, owner : string, attempt : AttemptRowType, questions : GradeQuestionType[], grade : GradeResultType) => {
    const wrong : { qid : string; ans : unknown }[] = [];
    const right : string[] = [];

    for (const q of questions) {
        const mine = attempt.answers[q.id];
        if (!isAnswered(q.qtype, mine)) continue;

        if (grade.correct[q.id]) right.push(q.id);
        else wrong.push({ qid : q.id, ans : mine });
    }

    await addWrong(client, owner, wrong);
    await addRight(client, owner, right);
};

const LIST_SELECT = `
    SELECT id, set_id, title, kind, mode, source, full_exam, status, cardinality(question_ids) AS total,
           (SELECT count(*) FROM jsonb_object_keys(answers)) AS answered,
           score, correct_count, passed, elapsed_sec, time_limit_sec,
           to_char(started_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS started_at,
           to_char(finished_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS finished_at
      FROM exam_attempts`;

type ListDbRowType = {
    id : string; set_id : string | null; title : string; kind : ExamKindType; mode : AttemptModeType; source : AttemptSourceType;
    full_exam : boolean; status : 'doing' | 'done'; total : number; answered : string; score : string | null; correct_count : number | null;
    passed : boolean | null; elapsed_sec : number; time_limit_sec : number; started_at : string; finished_at : string | null;
};

const toListRow = (row : ListDbRowType) : AttemptListRowType => ({
    id : row.id,
    setId : row.set_id,
    title : row.title,
    kind : row.kind,
    mode : row.mode,
    source : row.source,
    fullExam : row.full_exam,
    status : row.status,
    total : Number(row.total),
    answered : Number(row.answered),
    score : row.score === null ? null : Number(row.score),
    correctCount : row.correct_count,
    passed : row.passed,
    elapsedSec : row.elapsed_sec,
    timeLimitSec : row.time_limit_sec,
    startedAt : row.started_at,
    finishedAt : row.finished_at,
});

export const attemptStore = {
    async create(owner : string, input : AttemptCreateType) : Promise<string> {
        const { rows } = await useDb().query<{ id : string }>(
            `INSERT INTO exam_attempts (owner, set_id, title, kind, mode, source, full_exam, question_ids, subjects, time_limit_sec)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
            [ owner, input.setId, input.title, input.kind, input.mode, input.source, input.fullExam, input.questionIds, input.subjects, input.timeLimitSec ],
        );

        return rows[0]!.id;
    },

    async find(owner : string, id : string) : Promise<AttemptRowType | null> {
        if (!isUuid(id)) return null;

        const { rows } = await useDb().query<AttemptDbRowType>(`${SELECT} WHERE id = $1 AND owner = $2`, [ id, owner ]);

        return rows[0] ? toRow(rows[0]) : null;
    },

    async findDoingForSet(owner : string, setId : string) : Promise<AttemptRowType | null> {
        const { rows } = await useDb().query<AttemptDbRowType>(
            `${SELECT} WHERE owner = $1 AND set_id = $2 AND source = 'set' AND status = 'doing' ORDER BY updated_at DESC LIMIT 1`,
            [ owner, setId ],
        );

        return rows[0] ? toRow(rows[0]) : null;
    },

    async dropDoingForSet(owner : string, setId : string) : Promise<void> {
        await useDb().query(
            `DELETE FROM exam_attempts WHERE owner = $1 AND set_id = $2 AND source = 'set' AND status = 'doing'`,
            [ owner, setId ],
        );
    },

    async save(owner : string, id : string, input : AttemptSaveType) : Promise<boolean> {
        const { rowCount } = await useDb().query(
            `UPDATE exam_attempts
                SET answers = $3, flags = $4, self_marks = $5, elapsed_sec = GREATEST(elapsed_sec, $6), current_no = $7, updated_at = now()
              WHERE id = $1 AND owner = $2 AND status = 'doing'`,
            [ id, owner, JSON.stringify(input.answers), input.flags, JSON.stringify(input.selfMarks), input.elapsedSec, input.currentNo ],
        );

        return Boolean(rowCount);
    },

    async submit(owner : string, attempt : AttemptRowType) : Promise<GradeResultType> {
        const questions = await gradeQuestions(attempt);
        const grade = gradeAttempt(questions, attempt.answers, attempt.selfMarks, attempt.subjects, attempt.kind, attempt.fullExam);

        await withTransaction(async client => {
            const { rowCount } = await client.query(
                `SELECT 1 FROM exam_attempts WHERE id = $1 AND owner = $2 AND status = 'doing' FOR UPDATE`,
                [ attempt.id, owner ],
            );

            if (!rowCount) throw createError({ statusCode : 409, message : '이미 채점한 시험입니다.' });

            await writeGrade(client, attempt.id, grade, true);
            await applyWrongNotes(client, owner, attempt, questions, grade);
        });

        return grade;
    },

    async mark(owner : string, attempt : AttemptRowType, questionId : string, correct : boolean) : Promise<GradeResultType> {
        const selfMarks = { ...attempt.selfMarks, [questionId] : correct };
        const questions = await gradeQuestions(attempt);
        const grade = gradeAttempt(questions, attempt.answers, selfMarks, attempt.subjects, attempt.kind, attempt.fullExam);

        await withTransaction(async client => {
            await client.query('UPDATE exam_attempts SET self_marks = $2 WHERE id = $1', [ attempt.id, JSON.stringify(selfMarks) ]);
            await writeGrade(client, attempt.id, grade, false);

            if (correct) {
                await client.query(
                    'UPDATE exam_wrong_notes SET resolved = true, updated_at = now() WHERE owner = $1 AND question_id = $2',
                    [ owner, questionId ],
                );
            } else {
                await client.query(
                    `INSERT INTO exam_wrong_notes (owner, question_id, last_answer) VALUES ($1, $2, $3)
                     ON CONFLICT (owner, question_id) DO UPDATE SET resolved = false, last_answer = excluded.last_answer, updated_at = now()`,
                    [ owner, questionId, JSON.stringify(attempt.answers[questionId] ?? null) ],
                );
            }
        });

        return grade;
    },

    async list(owner : string, filter : { kind? : ExamKindType; source? : AttemptSourceType } = {}) : Promise<AttemptListRowType[]> {
        const where = [ 'owner = $1' ];
        const params : unknown[] = [ owner ];

        if (filter.kind) {
            params.push(filter.kind);
            where.push(`kind = $${params.length}`);
        }
        if (filter.source) {
            params.push(filter.source);
            where.push(`source = $${params.length}`);
        }

        const { rows } = await useDb().query<ListDbRowType>(
            `${LIST_SELECT} WHERE ${where.join(' AND ')} ORDER BY COALESCE(finished_at, updated_at) DESC LIMIT 500`,
            params,
        );

        return rows.map(toListRow);
    },

    async remove(owner : string, id : string) : Promise<boolean> {
        const { rowCount } = await useDb().query('DELETE FROM exam_attempts WHERE id = $1 AND owner = $2', [ id, owner ]);

        return Boolean(rowCount);
    },

    async progressBySet(owner : string) : Promise<Map<string, { best : number | null; bestPassed : boolean | null; lastAt : string | null; doing : { id : string; answered : number; total : number; mode : AttemptModeType } | null }>> {
        const db = useDb();
        const done = await db.query<{ set_id : string; best : string | null; best_passed : boolean | null; last_at : string | null }>(
            `SELECT set_id, max(score) AS best, (array_agg(passed ORDER BY score DESC NULLS LAST))[1] AS best_passed,
                    to_char(max(finished_at) AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD') AS last_at
               FROM exam_attempts
              WHERE owner = $1 AND source = 'set' AND status = 'done' AND set_id IS NOT NULL
              GROUP BY set_id`,
            [ owner ],
        );
        const doing = await db.query<{ id : string; set_id : string; mode : AttemptModeType; total : number; answered : string }>(
            `SELECT DISTINCT ON (set_id) id, set_id, mode, cardinality(question_ids) AS total,
                    (SELECT count(*) FROM jsonb_object_keys(answers)) AS answered
               FROM exam_attempts
              WHERE owner = $1 AND source = 'set' AND status = 'doing' AND set_id IS NOT NULL
              ORDER BY set_id, updated_at DESC`,
            [ owner ],
        );

        const map = new Map<string, { best : number | null; bestPassed : boolean | null; lastAt : string | null; doing : { id : string; answered : number; total : number; mode : AttemptModeType } | null }>();

        for (const row of done.rows) {
            map.set(row.set_id, { best : row.best === null ? null : Number(row.best), bestPassed : row.best_passed, lastAt : row.last_at, doing : null });
        }
        for (const row of doing.rows) {
            const box = map.get(row.set_id) ?? { best : null, bestPassed : null, lastAt : null, doing : null };
            box.doing = { id : row.id, answered : Number(row.answered), total : Number(row.total), mode : row.mode };
            map.set(row.set_id, box);
        }

        return map;
    },

    async doneForStats(owner : string) : Promise<{ id : string; title : string; kind : ExamKindType; score : number; passed : boolean | null; subjectScores : SubjectScoreType[]; finishedAt : string; finishedDay : string }[]> {
        const { rows } = await useDb().query<{ id : string; title : string; kind : ExamKindType; score : string; passed : boolean | null; subject_scores : SubjectScoreType[] | null; finished_at : string; finished_day : string }>(
            `SELECT id, title, kind, score, passed, subject_scores,
                    to_char(finished_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS finished_at, to_char(finished_at AT TIME ZONE 'Asia/Seoul', 'MM.DD') AS finished_day
               FROM exam_attempts
              WHERE owner = $1 AND status = 'done' AND score IS NOT NULL
              ORDER BY finished_at`,
            [ owner ],
        );

        return rows.map(row => ({
            id : row.id,
            title : row.title,
            kind : row.kind,
            score : Number(row.score),
            passed : row.passed,
            subjectScores : row.subject_scores ?? [],
            finishedAt : row.finished_at,
            finishedDay : row.finished_day,
        }));
    },

    async latestDoing(owner : string) : Promise<AttemptListRowType | null> {
        const { rows } = await useDb().query<ListDbRowType>(
            `${LIST_SELECT} WHERE owner = $1 AND status = 'doing' ORDER BY updated_at DESC LIMIT 1`,
            [ owner ],
        );

        return rows[0] ? toListRow(rows[0]) : null;
    },

    async countMock(owner : string) : Promise<number> {
        const { rows } = await useDb().query<{ count : string }>(
            `SELECT count(*) FROM exam_attempts WHERE owner = $1 AND source = 'mock2027'`,
            [ owner ],
        );

        return Number(rows[0]?.count ?? 0);
    },
};
