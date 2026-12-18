/**
 * 관리자 입력 확인
 * @description
 *  - 문제 관리 화면에서 받은 시험지 · 문항 값을 확인하고 다듬는다. 잘못된 값은 이유를 한글로 400 에 담아 알린다
 *  - readSetInput — 시험지. 구분(필기 · 실기) · 종류(기출 · 연습문제) · 이름(100자) · 연도 · 회차 · 시험일 · 출제기준 · 과목(1 ~ 10개, 과목마다 30자) ·
 *    제한 시간(10 ~ 300분) · 출처 메모(200자) · 정렬 순서 · 공개 여부
 *  - readQuestionInput — 문항. 번호(1 ~ 500) · 과목(그 시험지의 과목 가운데 하나, 과목 번호는 과목 순서로 정함) · 유형(객관식 · 주관식) ·
 *    문제(HTML 을 걸러 2만 자까지) · 보기(객관식 2 ~ 5개, 걸러서) · 정답(객관식은 보기 번호 1개 이상, 주관식은 인정 답안 1 ~ 10개) · 해설(5,000자)
 *  - 문제 · 보기 HTML 은 cleanQuestionHtml 로 거른다(그림은 {{img}}/ 주소만)
 * @author ky
 */

type RecordType = Record<string, unknown>;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const optionalInt = (value : unknown, label : string, min : number, max : number) : number | null =>
    value === null || value === undefined || value === '' ? null : readInt(value, label, min, max);

export const readSetInput = (body : RecordType) : SetInputType => {
    const kind = body.kind === 'practical' ? 'practical' : body.kind === 'written' ? 'written' : null;
    const category = body.category === 'practice' ? 'practice' : body.category === 'past' ? 'past' : null;
    const syllabus = [ 'old', '2020', '2027' ].includes(String(body.syllabus)) ? String(body.syllabus) as SyllabusType : null;

    if (!kind) throw fail('필기 · 실기 구분을 선택해 주세요.');
    if (!category) throw fail('기출 · 연습문제 구분을 선택해 주세요.');
    if (!syllabus) throw fail('출제기준을 선택해 주세요.');

    const subjects = (Array.isArray(body.subjects) ? body.subjects : [])
        .map(one => (typeof one === 'string' ? one.trim() : ''))
        .filter(Boolean);

    if (!subjects.length || subjects.length > 10) throw fail('과목은 1 ~ 10개 입력해 주세요.');
    if (subjects.some(one => one.length > 30)) throw fail('과목 이름은 30자까지 입력할 수 있습니다.');
    if (new Set(subjects).size !== subjects.length) throw fail('같은 이름의 과목이 있습니다.');

    const examDate = typeof body.examDate === 'string' && body.examDate ? body.examDate : null;

    if (examDate && !DATE.test(examDate)) throw fail('시험일을 다시 선택해 주세요.');

    return {
        kind,
        category,
        title : readText(body.title, '시험지 이름', 100),
        year : optionalInt(body.year, '연도', 2000, 2100),
        round : optionalInt(body.round, '회차', 1, 10),
        examDate,
        syllabus,
        subjects,
        timeLimitMin : readInt(body.timeLimitMin, '제한 시간', 10, 300),
        sourceNote : readText(body.sourceNote ?? '', '출처 메모', 200, false),
        sort : optionalInt(body.sort, '정렬 순서', -1000, 1000) ?? 0,
        isOpen : body.isOpen !== false,
    };
};

export const readQuestionInput = (body : RecordType, subjects : string[], label = '') : QuestionInputType => {
    const head = label ? `${label} : ` : '';
    const wrap = <T>(work : () => T) : T => {
        try {
            return work();
        } catch (error) {
            const reason = (error as { message? : string }).message ?? '';
            throw fail(`${head}${reason}`);
        }
    };

    return wrap(() => {
        const qtype = body.qtype === 'short' ? 'short' : 'choice';
        const subject = readText(body.subject, '과목', 30);
        const index = subjects.indexOf(subject);

        if (index < 0) throw fail(`과목은 ${subjects.join(' · ')} 가운데 하나로 입력해 주세요.`);

        const html = cleanQuestionHtml(String(body.body ?? ''));

        if (!html) throw fail('문제를 입력해 주세요.');
        if (html.length > 20000) throw fail('문제는 2만 자까지 입력할 수 있습니다.');

        let choices : string[] = [];
        let answer : number[] = [];
        let answerText : string[] = [];

        if (qtype === 'choice') {
            choices = (Array.isArray(body.choices) ? body.choices : []).map(one => cleanQuestionHtml(String(one ?? '')));

            while (choices.length && !choices[choices.length - 1]) choices.pop();

            if (choices.length < 2 || choices.length > 5) throw fail('보기는 2 ~ 5개 입력해 주세요.');
            if (choices.some(one => !one)) throw fail('비어 있는 보기가 있습니다.');

            answer = [ ...new Set((Array.isArray(body.answer) ? body.answer : [ body.answer ]).map(Number)) ]
                .filter(one => Number.isInteger(one) && one >= 1 && one <= choices.length)
                .sort((a, b) => a - b);

            if (!answer.length) throw fail('정답 번호를 입력해 주세요.');
        } else {
            answerText = (Array.isArray(body.answerText) ? body.answerText : [])
                .map(one => (typeof one === 'string' ? one.trim() : ''))
                .filter(Boolean);

            if (!answerText.length || answerText.length > 10) throw fail('인정 답안을 1 ~ 10개 입력해 주세요.');
            if (answerText.some(one => one.length > 500)) throw fail('인정 답안은 500자까지 입력할 수 있습니다.');
        }

        return {
            no : readInt(body.no, '번호', 1, 500),
            subjectNo : index + 1,
            subject,
            qtype,
            body : html,
            choices,
            answer,
            answerText,
            explanation : readText(body.explanation ?? '', '해설', 5000, false),
        };
    });
};
