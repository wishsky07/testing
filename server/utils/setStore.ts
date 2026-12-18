/**
 * 시험지 · 문항 다루기
 * @description
 *  - exam_sets(시험지) · exam_questions(문항) · exam_images(문제 그림) 표를 읽고 쓴다
 *  - listSets — 시험지 목록. 문항 수(count)를 함께 준다. 사용자 화면은 공개한 시험지(is_open)만, 관리자는 전부 본다.
 *    순서는 연습문제(sort)가 뒤, 기출은 시험일 최근 것부터
 *  - findSet — 시험지 하나. 없으면 null
 *  - questionsOfSet — 시험지의 문항을 번호 순서로
 *  - questionsByIds — 문항 id 목록의 문항을 그 순서대로. 지운 문항은 빠진다. 어느 시험지 몇 번인지(origin)를 함께 준다
 *  - pickMock — 2027 기준 모의고사 문항을 고른다. 과목마다(MOCK_POOL) 공개한 필기 시험지의 객관식 문항에서 무작위로 20문항씩, 과목 순서대로 놓는다.
 *    2019년 이전 기준 회차는 과목이 달라 쓰지 않는다
 *  - pickSubject — 과목 하나에서 무작위로 count 문항. pickRandom — 2020년 기준 이후 필기 객관식 문항 전체에서 무작위로 count 문항
 *  - saveSet · deleteSet · saveQuestion · deleteQuestion · upsertQuestions — 관리자 화면이 쓴다. 같은 시험지 · 같은 번호 문항은 고쳐 쓴다(upsert)
 *  - 시험지를 지우면 문항과 그 문항의 오답노트도 함께 지워진다. 응시 기록은 남지만 지운 문항은 결과에서 빠진다
 *  - saveImage · findImage — 문제 그림을 넣고 꺼낸다. 경로는 문항 HTML 의 {{img}} 뒤에 붙는 값이다
 * @author ky
 */

export type SetKindType = 'written' | 'practical';
export type SetCategoryType = 'past' | 'practice';
export type SyllabusType = 'old' | '2020' | '2027';

export type SetRowType = {
    id : string;
    kind : SetKindType;
    category : SetCategoryType;
    title : string;
    year : number | null;
    round : number | null;
    examDate : string | null;
    syllabus : SyllabusType;
    subjects : string[];
    timeLimitMin : number;
    sourceNote : string;
    sort : number;
    isOpen : boolean;
    count : number;
};

export type QuestionRowType = {
    id : string;
    setId : string;
    setTitle : string;
    no : number;
    subjectNo : number;
    subject : string;
    qtype : 'choice' | 'short';
    body : string;
    choices : string[];
    answer : number[];
    answerText : string[];
    explanation : string;
    explanationSource : string;
};

export type SetInputType = {
    kind : SetKindType;
    category : SetCategoryType;
    title : string;
    year : number | null;
    round : number | null;
    examDate : string | null;
    syllabus : SyllabusType;
    subjects : string[];
    timeLimitMin : number;
    sourceNote : string;
    sort : number;
    isOpen : boolean;
};

export type QuestionInputType = {
    no : number;
    subjectNo : number;
    subject : string;
    qtype : 'choice' | 'short';
    body : string;
    choices : string[];
    answer : number[];
    answerText : string[];
    explanation : string;
};

type SetDbRowType = {
    id : string; kind : SetKindType; category : SetCategoryType; title : string; year : number | null; round : number | null;
    exam_date : string | null; syllabus : SyllabusType; subjects : string[]; time_limit_min : number; source_note : string;
    sort : number; is_open : boolean; count : string;
};

type QuestionDbRowType = {
    id : string; set_id : string; set_title : string; no : number; subject_no : number; subject : string; qtype : 'choice' | 'short';
    body : string; choices : string[]; answer : number[]; answer_text : string[]; explanation : string; explanation_source : string;
};

const SET_SELECT = `
    SELECT s.id, s.kind, s.category, s.title, s.year, s.round, to_char(s.exam_date, 'YYYY-MM-DD') AS exam_date, s.syllabus, s.subjects,
           s.time_limit_min, s.source_note, s.sort, s.is_open,
           (SELECT count(*) FROM exam_questions q WHERE q.set_id = s.id) AS count
      FROM exam_sets s`;

const SET_ORDER = 'ORDER BY s.category = \'practice\', s.sort, s.exam_date DESC NULLS LAST, s.created_at DESC';

const QUESTION_SELECT = `
    SELECT q.id, q.set_id, s.title AS set_title, q.no, q.subject_no, q.subject, q.qtype, q.body, q.choices, q.answer, q.answer_text,
           q.explanation, q.explanation_source
      FROM exam_questions q
      JOIN exam_sets s ON s.id = q.set_id`;

const toSet = (row : SetDbRowType) : SetRowType => ({
    id : row.id,
    kind : row.kind,
    category : row.category,
    title : row.title,
    year : row.year,
    round : row.round,
    examDate : row.exam_date,
    syllabus : row.syllabus,
    subjects : row.subjects,
    timeLimitMin : row.time_limit_min,
    sourceNote : row.source_note,
    sort : row.sort,
    isOpen : row.is_open,
    count : Number(row.count),
});

const toQuestion = (row : QuestionDbRowType) : QuestionRowType => ({
    id : row.id,
    setId : row.set_id,
    setTitle : row.set_title,
    no : row.no,
    subjectNo : row.subject_no,
    subject : row.subject,
    qtype : row.qtype,
    body : row.body,
    choices : row.choices,
    answer : row.answer,
    answerText : row.answer_text,
    explanation : row.explanation,
    explanationSource : row.explanation_source,
});

const pickIds = async (where : string, params : unknown[], count : number) : Promise<string[]> => {
    const { rows } = await useDb().query<{ id : string }>(
        `SELECT q.id
           FROM exam_questions q
           JOIN exam_sets s ON s.id = q.set_id
          WHERE s.is_open AND s.kind = 'written' AND q.qtype = 'choice' AND s.syllabus <> 'old' AND ${where}
          ORDER BY random()
          LIMIT ${Math.max(1, Math.min(200, count))}`,
        params,
    );

    return rows.map(row => row.id);
};

export const setStore = {
    async listSets(options : { kind? : SetKindType; openOnly? : boolean } = {}) : Promise<SetRowType[]> {
        const where : string[] = [];
        const params : unknown[] = [];

        if (options.kind) {
            params.push(options.kind);
            where.push(`s.kind = $${params.length}`);
        }
        if (options.openOnly) where.push('s.is_open');

        const { rows } = await useDb().query<SetDbRowType>(
            `${SET_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ${SET_ORDER}`,
            params,
        );

        return rows.map(toSet);
    },

    async findSet(id : string) : Promise<SetRowType | null> {
        if (!isUuid(id)) return null;

        const { rows } = await useDb().query<SetDbRowType>(`${SET_SELECT} WHERE s.id = $1`, [ id ]);

        return rows[0] ? toSet(rows[0]) : null;
    },

    async questionsOfSet(setId : string) : Promise<QuestionRowType[]> {
        const { rows } = await useDb().query<QuestionDbRowType>(`${QUESTION_SELECT} WHERE q.set_id = $1 ORDER BY q.no`, [ setId ]);

        return rows.map(toQuestion);
    },

    async questionsByIds(ids : string[]) : Promise<QuestionRowType[]> {
        if (!ids.length) return [];

        const { rows } = await useDb().query<QuestionDbRowType>(`${QUESTION_SELECT} WHERE q.id = ANY($1::uuid[])`, [ ids ]);
        const map = new Map(rows.map(row => [ row.id, toQuestion(row) ]));

        return ids.map(id => map.get(id)).filter((row) : row is QuestionRowType => Boolean(row));
    },

    async pickMock() : Promise<string[]> {
        const ids : string[] = [];

        for (const subject of SUBJECTS_2027) {
            ids.push(...await pickIds('q.subject = ANY($1::text[])', [ MOCK_POOL[subject] ], MOCK_PER_SUBJECT));
        }

        return ids;
    },

    async pickSubject(subject : string, count : number) : Promise<string[]> {
        return pickIds('q.subject = $1', [ subject ], count);
    },

    async pickRandom(count : number) : Promise<string[]> {
        return pickIds('TRUE', [], count);
    },

    async saveSet(id : string | null, input : SetInputType) : Promise<string> {
        const params = [
            input.kind, input.category, input.title, input.year, input.round, input.examDate, input.syllabus, input.subjects,
            input.timeLimitMin, input.sourceNote, input.sort, input.isOpen,
        ];

        if (id) {
            const { rowCount } = await useDb().query(
                `UPDATE exam_sets SET kind = $1, category = $2, title = $3, year = $4, round = $5, exam_date = $6, syllabus = $7, subjects = $8,
                        time_limit_min = $9, source_note = $10, sort = $11, is_open = $12, updated_at = now()
                  WHERE id = $13`,
                [ ...params, id ],
            );

            if (!rowCount) throw createError({ statusCode : 404, message : '없는 시험지입니다.' });

            return id;
        }

        const { rows } = await useDb().query<{ id : string }>(
            `INSERT INTO exam_sets (kind, category, title, year, round, exam_date, syllabus, subjects, time_limit_min, source_note, sort, is_open)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
            params,
        );

        return rows[0]!.id;
    },

    async deleteSet(id : string) : Promise<boolean> {
        const { rowCount } = await useDb().query('DELETE FROM exam_sets WHERE id = $1', [ id ]);

        return Boolean(rowCount);
    },

    async findQuestion(id : string) : Promise<QuestionRowType | null> {
        if (!isUuid(id)) return null;

        const { rows } = await useDb().query<QuestionDbRowType>(`${QUESTION_SELECT} WHERE q.id = $1`, [ id ]);

        return rows[0] ? toQuestion(rows[0]) : null;
    },

    async saveQuestion(setId : string, id : string | null, input : QuestionInputType) : Promise<string> {
        const params = [
            input.no, input.subjectNo, input.subject, input.qtype, input.body, input.choices, input.answer, input.answerText, input.explanation,
        ];

        try {
            if (id) {
                const { rowCount } = await useDb().query(
                    `UPDATE exam_questions SET no = $1, subject_no = $2, subject = $3, qtype = $4, body = $5, choices = $6, answer = $7,
                            answer_text = $8, explanation = $9, updated_at = now()
                      WHERE id = $10 AND set_id = $11`,
                    [ ...params, id, setId ],
                );

                if (!rowCount) throw createError({ statusCode : 404, message : '없는 문항입니다.' });

                return id;
            }

            const { rows } = await useDb().query<{ id : string }>(
                `INSERT INTO exam_questions (no, subject_no, subject, qtype, body, choices, answer, answer_text, explanation, set_id)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
                [ ...params, setId ],
            );

            return rows[0]!.id;
        } catch (error) {
            if ((error as { code? : string }).code === '23505') {
                throw createError({ statusCode : 409, message : `${input.no}번 문항이 이미 있습니다. 다른 번호를 입력해 주세요.` });
            }
            throw error;
        }
    },

    async deleteQuestion(id : string) : Promise<boolean> {
        const { rowCount } = await useDb().query('DELETE FROM exam_questions WHERE id = $1', [ id ]);

        return Boolean(rowCount);
    },

    async upsertQuestions(setId : string, list : QuestionInputType[]) : Promise<number> {
        return withTransaction(async client => {
            for (const q of list) {
                await client.query(
                    `INSERT INTO exam_questions (set_id, no, subject_no, subject, qtype, body, choices, answer, answer_text, explanation)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                     ON CONFLICT (set_id, no) DO UPDATE SET
                       subject_no = excluded.subject_no, subject = excluded.subject, qtype = excluded.qtype, body = excluded.body,
                       choices = excluded.choices, answer = excluded.answer, answer_text = excluded.answer_text,
                       explanation = excluded.explanation, updated_at = now()`,
                    [ setId, q.no, q.subjectNo, q.subject, q.qtype, q.body, q.choices, q.answer, q.answerText, q.explanation ],
                );
            }

            return list.length;
        });
    },

    async saveImage(path : string, mime : string, bytes : Buffer) : Promise<void> {
        await useDb().query(
            `INSERT INTO exam_images (path, mime, bytes, size) VALUES ($1, $2, $3, $4)
             ON CONFLICT (path) DO UPDATE SET mime = excluded.mime, bytes = excluded.bytes, size = excluded.size`,
            [ path, mime, bytes, bytes.length ],
        );
    },

    async findImage(path : string) : Promise<{ mime : string; bytes : Buffer } | null> {
        const { rows } = await useDb().query<{ mime : string; bytes : Buffer }>('SELECT mime, bytes FROM exam_images WHERE path = $1', [ path ]);

        return rows[0] ?? null;
    },
};
