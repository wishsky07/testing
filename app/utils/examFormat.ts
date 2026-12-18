import { MOCK, SYLLABUS_LABEL } from '~/constants/exam';
import type { SetListRowType, StartTargetType } from '~/types/exam';

/**
 * 시험 표기 · 풀기 대상 만들기
 * @description
 *  - 여러 화면이 같은 모양으로 쓰는 글 만들기와 풀기 방법 선택 창에 넘길 값 만들기를 모은다
 *  - formatDuration — 초를 「1:12:35」(시간이 없으면 「12:35」) 로
 *  - formatMinutes — 분을 「2시간 30분」 으로
 *  - formatDate — 「2022-04-24」 를 「2022.04.24」 로, 「2026-12-18 13:14」 는 날짜만
 *  - formatScore — 점수를 정수면 그대로, 아니면 소수 첫째 자리까지
 *  - isFilled — 답을 적었는지(객관식은 번호, 실기는 빈칸이 아닌 글). 서버 채점의 「안 푼 문항」 과 같은 기준
 *  - isShortRight — 실기 답이 인정 답안 가운데 하나와 같은지. 서버와 같이 전각 · 반각을 맞추고 소문자로, 띄어쓰기 · 줄바꿈을 지운 뒤 견준다
 *  - setTarget — 시험지 목록 한 줄을 풀기 대상으로(문항 수 · 제한 시간 · 출제기준 · 풀던 응시)
 *  - mockTarget — 2027 기준 모의고사(4과목 80문항 · 2시간)
 *  - subjectTarget — 과목 하나에서 count 문항(연습 모드 먼저), randomTarget — 필기 전체에서 count 문항
 *  - wrongTarget — 오답노트의 다시 풀 문제(필기 · 실기, 과목)를 count 문항까지
 *  - retryTarget — 다 푼 응시를 같은 문제로 다시(onlyWrong 이면 틀린 문제만)
 * @author ky
 */

export const formatDuration = (sec : number) : string => {
    const total = Math.max(0, Math.floor(sec));
    const h = Math.floor(total / 3600);
    const m = Math.floor(total % 3600 / 60);
    const s = total % 60;
    const pad = (value : number) => String(value).padStart(2, '0');

    return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
};

export const formatMinutes = (minutes : number) : string => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;

    return [ h ? `${h}시간` : '', m ? `${m}분` : '' ].filter(Boolean).join(' ') || '0분';
};

export const formatDate = (value : string | null | undefined) : string => (value ? value.slice(0, 10).replaceAll('-', '.') : '-');

export const formatScore = (value : number | null | undefined) : string => {
    if (value === null || value === undefined) return '-';

    return Number.isInteger(value) ? String(value) : value.toFixed(1);
};

export const isFilled = (qtype : 'choice' | 'short', value : unknown) : boolean =>
    qtype === 'choice' ? Number.isInteger(value) : typeof value === 'string' && value.trim() !== '';

export const isShortRight = (value : unknown, answerText : string[]) : boolean => {
    const normalize = (text : string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');

    if (typeof value !== 'string' || !value.trim()) return false;

    return answerText.some(text => normalize(text) === normalize(value));
};

export const setTarget = (row : SetListRowType) : StartTargetType => ({
    request : { type : 'set', setId : row.id },
    title : row.title,
    desc : `${SYLLABUS_LABEL[row.syllabus]} · ${row.count}문항 · 실전 ${formatMinutes(row.timeLimitMin)}`,
    count : row.count,
    timeLimitMin : row.timeLimitMin,
    kind : row.kind,
    doing : row.doing,
});

export const mockTarget = () : StartTargetType => ({
    request : { type : 'mock2027' },
    title : '2027 기준 모의고사',
    desc : `2020 ~ 2022년 기출에서 과목마다 20문항씩 골라 4과목 ${MOCK.count}문항으로 풉니다. 실전 ${formatMinutes(MOCK.minutes)}`,
    count : MOCK.count,
    timeLimitMin : MOCK.minutes,
    kind : 'written',
});

export const subjectTarget = (subject : string, count = 20) : StartTargetType => ({
    request : { type : 'subject', subject, count },
    title : `${subject} ${count}문항`,
    desc : `2020년 기준 이후 필기 기출에서 ${subject} 문항을 무작위로 ${count}개 골라 풉니다.`,
    count,
    timeLimitMin : null,
    kind : 'written',
    modes : [ 'practice', 'real' ],
});

export const randomTarget = (count = 20) : StartTargetType => ({
    request : { type : 'random', count },
    title : `랜덤 ${count}문항`,
    desc : `2020년 기준 이후 필기 기출 전체에서 무작위로 ${count}문항을 골라 풉니다.`,
    count,
    timeLimitMin : null,
    kind : 'written',
    modes : [ 'practice', 'real' ],
});

export const wrongTarget = (kind : 'written' | 'practical', subject : string | null, count : number) : StartTargetType => ({
    request : { type : 'wrong', kind, subject : subject ?? undefined, count },
    title : `오답 다시 풀기${subject ? ` — ${subject}` : ''}`,
    desc : `오답노트의 다시 풀 문제 가운데 최근에 틀린 것부터 ${count}문항을 풉니다. 맞히면 「다시 맞힘」 으로 바뀝니다.`,
    count,
    timeLimitMin : null,
    kind,
    modes : [ 'practice', 'real' ],
});

export const retryTarget = (attemptId : string, title : string, count : number, onlyWrong : boolean, kind : 'written' | 'practical', timeLimitMin : number | null) : StartTargetType => ({
    request : { type : 'retry', attemptId, onlyWrong },
    title : `${title} ${onlyWrong ? '틀린 문제' : '다시 풀기'}`,
    desc : onlyWrong ? `틀리거나 풀지 않은 ${count}문항만 다시 풉니다.` : `같은 ${count}문항을 처음부터 다시 풉니다.`,
    count,
    timeLimitMin,
    kind,
    modes : onlyWrong ? [ 'practice', 'real' ] : [ 'real', 'practice' ],
});
