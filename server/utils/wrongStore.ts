/**
 * 오답노트 다루기
 * @description
 *  - exam_wrong_notes(오답노트) 표를 읽고 쓴다. 계정(owner)별로 나뉜다. 담고 빼는 일은 채점(attemptStore.submit · mark)이 하고, 여기서는 보기 · 메모 · 상태 바꾸기만 한다
 *  - list — 오답노트 전체. 문항(문제 · 보기 · 정답 · 해설)과 어느 시험지 몇 번인지를 붙여, 최근에 틀린 것부터 준다. 시험지를 지워 문항이 없어진 것은 빠진다
 *  - recent — 첫 화면 「최근 오답」. 아직 다시 풀 문제(resolved = false) 가운데 최근에 틀린 것부터 limit 개
 *  - counts — 다시 풀 문제 수 · 다시 맞힌 문제 수
 *  - pickIds — 「오답 다시 풀기」 로 풀 문항. 다시 풀 문제 가운데 필기 · 실기(kind)와 과목(subject)이 맞는 것을 최근에 틀린 것부터 limit 개
 *  - saveMemo — 메모를 저장한다(2,000자까지). 오답노트에 없는 문항이면 false
 *  - setResolved — 「다시 맞힘」 · 「다시 풀 문제」 로 직접 바꾼다
 *  - remove — 오답노트에서 뺀다
 * @author ky
 */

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

type WrongDbRowType = {
    question_id : string; set_id : string; set_title : string; kind : ExamKindType; no : number; subject : string; qtype : 'choice' | 'short';
    body : string; choices : string[]; answer : number[]; answer_text : string[]; explanation : string; explanation_source : string;
    last_answer : number | string | null; wrong_count : number; right_count : number; resolved : boolean; memo : string; last_wrong_at : string;
};

const SELECT = `
    SELECT w.question_id, q.set_id, s.title AS set_title, s.kind, q.no, q.subject, q.qtype, q.body, q.choices, q.answer, q.answer_text,
           q.explanation, q.explanation_source, w.last_answer, w.wrong_count, w.right_count, w.resolved, w.memo,
           to_char(w.last_wrong_at AT TIME ZONE 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') AS last_wrong_at
      FROM exam_wrong_notes w
      JOIN exam_questions q ON q.id = w.question_id
      JOIN exam_sets s ON s.id = q.set_id`;

const toRow = (row : WrongDbRowType) : WrongRowType => ({
    questionId : row.question_id,
    setId : row.set_id,
    setTitle : row.set_title,
    kind : row.kind,
    no : row.no,
    subject : row.subject,
    qtype : row.qtype,
    body : toView(row.body),
    choices : row.choices.map(toView),
    answer : row.answer,
    answerText : row.answer_text,
    explanation : row.explanation,
    explanationSource : row.explanation_source,
    lastAnswer : row.last_answer,
    wrongCount : row.wrong_count,
    rightCount : row.right_count,
    resolved : row.resolved,
    memo : row.memo,
    lastWrongAt : row.last_wrong_at,
});

export const wrongStore = {
    async list(owner : string) : Promise<WrongRowType[]> {
        const { rows } = await useDb().query<WrongDbRowType>(`${SELECT} WHERE w.owner = $1 ORDER BY w.last_wrong_at DESC`, [ owner ]);

        return rows.map(toRow);
    },

    async recent(owner : string, limit : number) : Promise<WrongRowType[]> {
        const { rows } = await useDb().query<WrongDbRowType>(
            `${SELECT} WHERE w.owner = $1 AND NOT w.resolved ORDER BY w.last_wrong_at DESC LIMIT $2`,
            [ owner, limit ],
        );

        return rows.map(toRow);
    },

    async counts(owner : string) : Promise<{ active : number; resolved : number }> {
        const { rows } = await useDb().query<{ active : string; resolved : string }>(
            `SELECT count(*) FILTER (WHERE NOT w.resolved) AS active, count(*) FILTER (WHERE w.resolved) AS resolved
               FROM exam_wrong_notes w JOIN exam_questions q ON q.id = w.question_id
              WHERE w.owner = $1`,
            [ owner ],
        );

        return { active : Number(rows[0]?.active ?? 0), resolved : Number(rows[0]?.resolved ?? 0) };
    },

    async pickIds(owner : string, kind : ExamKindType, subject : string | null, limit : number) : Promise<{ id : string; subject : string }[]> {
        const params : unknown[] = [ owner, kind, limit ];
        let extra = '';

        if (subject) {
            params.push(subject);
            extra = `AND q.subject = $${params.length}`;
        }

        const { rows } = await useDb().query<{ id : string; subject : string }>(
            `SELECT q.id, q.subject
               FROM exam_wrong_notes w
               JOIN exam_questions q ON q.id = w.question_id
               JOIN exam_sets s ON s.id = q.set_id
              WHERE w.owner = $1 AND NOT w.resolved AND s.kind = $2 ${extra}
              ORDER BY w.last_wrong_at DESC
              LIMIT $3`,
            params,
        );

        return rows;
    },

    async saveMemo(owner : string, questionId : string, memo : string) : Promise<boolean> {
        const { rowCount } = await useDb().query(
            'UPDATE exam_wrong_notes SET memo = $3, updated_at = now() WHERE owner = $1 AND question_id = $2',
            [ owner, questionId, memo ],
        );

        return Boolean(rowCount);
    },

    async setResolved(owner : string, questionId : string, resolved : boolean) : Promise<boolean> {
        const { rowCount } = await useDb().query(
            'UPDATE exam_wrong_notes SET resolved = $3, updated_at = now() WHERE owner = $1 AND question_id = $2',
            [ owner, questionId, resolved ],
        );

        return Boolean(rowCount);
    },

    async remove(owner : string, questionId : string) : Promise<boolean> {
        const { rowCount } = await useDb().query('DELETE FROM exam_wrong_notes WHERE owner = $1 AND question_id = $2', [ owner, questionId ]);

        return Boolean(rowCount);
    },
};
