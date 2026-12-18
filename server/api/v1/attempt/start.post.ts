/**
 * 풀기 시작
 * @description
 *  - 시험지 목록 · 2027 모의고사 · 오답노트 · 채점 결과 화면의 풀기 단추가 부른다. 새 응시를 만들고 번호(id)를 돌려준다. 화면은 그 번호로 문제 풀이 화면을 연다
 *  - mode — real(실전 : 제한 시간 · 제출 후 채점) · practice(연습 : 한 문제씩 바로 채점, 시간 제한 없음)
 *  - type 별로 문항을 고른다
 *    - set : 시험지 하나를 번호 순서대로 다. 그 시험지를 풀던 응시가 있으면 새로 만들지 않고 그 응시를 돌려준다(resumed).
 *      처음부터 다시(fresh) 면 풀던 응시를 지우고 새로 만든다. 합격 여부를 가리는 시험(full_exam)이다
 *    - mock2027 : 2027 기준 모의고사. 4과목 20문항씩 80문항을 기출에서 무작위로 고른다(setStore.pickMock). 실전 2시간. 합격 여부를 가린다. 이름은 「2027 기준 모의고사 N회」
 *    - subject : 과목 하나에서 무작위 count(5 ~ 100) 문항. random : 2020년 기준 이후 필기 전체에서 무작위 count 문항
 *    - wrong : 오답노트의 다시 풀 문제에서 필기 · 실기(kind) · 과목(subject, 비우면 전부)으로 골라 최근에 틀린 것부터 count 문항
 *    - retry : 다 푼 응시(attemptId)를 같은 문제로 다시. onlyWrong 이면 틀린 문제(안 푼 문제 포함)만. 전부 다시 풀면 원래 응시처럼 합격 여부를 가린다
 *  - 과목별 · 랜덤 · 오답 · 다시 풀기 문항은 과목 순서(2020년 기준 5과목 → 그 밖)로 모아 놓는다
 *  - 고를 문항이 없으면 「풀 문제가 없습니다」 로 알린다
 * @author ky
 */

type StartBodyType = {
    type? : string;
    mode? : string;
    setId? : string;
    fresh? : boolean;
    subject? : string;
    count? : number;
    kind? : string;
    attemptId? : string;
    onlyWrong? : boolean;
};

const ORDER = [ '소프트웨어 설계', '소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리' ];
const SUFFIX = / (다시 풀기|틀린 문제)$/;

const groupBySubject = async (ids : string[]) : Promise<{ ids : string[]; subjects : string[] }> => {
    const rows = await setStore.questionsByIds(ids);
    const rank = (name : string) => {
        const index = ORDER.indexOf(name);

        return index < 0 ? 100 : index;
    };
    const sorted = rows.map((row, index) => ({ row, index })).sort((a, b) => rank(a.row.subject) - rank(b.row.subject) || a.index - b.index);
    const subjects : string[] = [];

    for (const { row } of sorted) if (!subjects.includes(row.subject)) subjects.push(row.subject);

    return { ids : sorted.map(one => one.row.id), subjects };
};

const baseTitle = (title : string) : string => {
    let result = title;

    while (SUFFIX.test(result)) result = result.replace(SUFFIX, '');

    return result;
};

export default defineEventHandler(async event => {
    const user = await requireUser(event);
    const owner = user.username;
    const body = (await readBody<StartBodyType>(event)) ?? {};
    const mode : AttemptModeType = body.mode === 'practice' ? 'practice' : 'real';
    const empty = () => createError({ statusCode : 404, message : '풀 문제가 없습니다.' });

    if (body.type === 'set') {
        const set = await setStore.findSet(String(body.setId ?? ''));

        if (!set || !set.isOpen) throw createError({ statusCode : 404, message : '없는 시험지입니다.' });

        if (body.fresh) {
            await attemptStore.dropDoingForSet(owner, set.id);
        } else {
            const doing = await attemptStore.findDoingForSet(owner, set.id);
            if (doing) return { id : doing.id, resumed : true };
        }

        const questions = await setStore.questionsOfSet(set.id);
        if (!questions.length) throw empty();

        const subjects = set.subjects.length ? set.subjects : [ ...new Set(questions.map(q => q.subject)) ];

        const id = await attemptStore.create(owner, {
            setId : set.id,
            title : set.title,
            kind : set.kind,
            mode,
            source : 'set',
            fullExam : true,
            questionIds : questions.map(q => q.id),
            subjects,
            timeLimitSec : timeLimitSec(mode, questions.length, set.timeLimitMin),
        });

        return { id, resumed : false };
    }

    if (body.type === 'mock2027') {
        const ids = await setStore.pickMock();
        if (!ids.length) throw empty();

        const id = await attemptStore.create(owner, {
            setId : null,
            title : `2027 기준 모의고사 ${await attemptStore.countMock(owner) + 1}회`,
            kind : 'written',
            mode,
            source : 'mock2027',
            fullExam : ids.length === SUBJECTS_2027.length * MOCK_PER_SUBJECT,
            questionIds : ids,
            subjects : SUBJECTS_2027,
            timeLimitSec : timeLimitSec(mode, ids.length, MOCK_TIME_MIN),
        });

        return { id, resumed : false };
    }

    if (body.type === 'subject' || body.type === 'random') {
        const count = readInt(body.count ?? 20, '문항 수', 5, 100);
        const subject = body.type === 'subject' ? readText(body.subject, '과목', 50) : '';
        const picked = body.type === 'subject' ? await setStore.pickSubject(subject, count) : await setStore.pickRandom(count);

        if (!picked.length) throw empty();

        const grouped = await groupBySubject(picked);
        const id = await attemptStore.create(owner, {
            setId : null,
            title : body.type === 'subject' ? `${subject} ${grouped.ids.length}문항` : `랜덤 ${grouped.ids.length}문항`,
            kind : 'written',
            mode,
            source : body.type,
            fullExam : false,
            questionIds : grouped.ids,
            subjects : grouped.subjects,
            timeLimitSec : timeLimitSec(mode, grouped.ids.length),
        });

        return { id, resumed : false };
    }

    if (body.type === 'wrong') {
        const kind : ExamKindType = body.kind === 'practical' ? 'practical' : 'written';
        const count = readInt(body.count ?? 20, '문항 수', 1, 200);
        const subject = typeof body.subject === 'string' && body.subject.trim() ? body.subject.trim() : null;
        const picked = await wrongStore.pickIds(owner, kind, subject, count);

        if (!picked.length) throw empty();

        const grouped = await groupBySubject(picked.map(one => one.id));
        const id = await attemptStore.create(owner, {
            setId : null,
            title : `오답 다시 풀기 ${grouped.ids.length}문항`,
            kind,
            mode,
            source : 'wrong',
            fullExam : false,
            questionIds : grouped.ids,
            subjects : grouped.subjects,
            timeLimitSec : timeLimitSec(mode, grouped.ids.length),
        });

        return { id, resumed : false };
    }

    if (body.type === 'retry') {
        const origin = await attemptStore.find(owner, String(body.attemptId ?? ''));

        if (!origin) throw createError({ statusCode : 404, message : '없는 응시 기록입니다.' });
        if (origin.status !== 'done') throw fail('채점을 마친 시험만 다시 풀 수 있습니다.');

        const view = await attemptView(owner, origin);
        const targets = body.onlyWrong ? view.questions.filter(q => !q.correct) : view.questions;

        if (!targets.length) throw createError({ statusCode : 404, message : body.onlyWrong ? '틀린 문제가 없습니다.' : '풀 문제가 없습니다.' });

        const subjects = origin.subjects.filter(subject => targets.some(q => q.subject === subject));
        const id = await attemptStore.create(owner, {
            setId : origin.setId,
            title : `${baseTitle(origin.title)} ${body.onlyWrong ? '틀린 문제' : '다시 풀기'}`,
            kind : origin.kind,
            mode,
            source : origin.source === 'mock2027' && !body.onlyWrong ? 'mock2027' : 'retry',
            fullExam : !body.onlyWrong && origin.fullExam,
            questionIds : targets.map(q => q.id),
            subjects,
            timeLimitSec : origin.source === 'mock2027' && !body.onlyWrong
                ? timeLimitSec(mode, targets.length, MOCK_TIME_MIN)
                : timeLimitSec(mode, targets.length),
        });

        return { id, resumed : false };
    }

    throw fail('풀기 방법을 선택해 주세요.');
});
