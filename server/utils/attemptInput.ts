/**
 * 풀이 저장 값 확인
 * @description
 *  - 풀이 저장 · 제출 창구가 받은 값을 다듬는다
 *  - 이 응시의 문항이 아닌 id 와 빈 답은 버린다. 객관식 답은 1 ~ 10 정수, 실기 답은 2,000자까지
 *  - 실기 맞음/틀림 고침(selfMarks)은 true · false 만, 표시해 둔 문항(flags)은 이 응시의 문항 id 만 남긴다
 *  - 흐른 시간은 0초 ~ 24시간, 보던 번호는 1 ~ 문항 수로 맞춘다
 * @author ky
 */

export type AttemptSaveBodyType = {
    answers? : Record<string, unknown>;
    flags? : unknown[];
    selfMarks? : Record<string, unknown>;
    elapsedSec? : number;
    currentNo? : number;
};

export const readAttemptSave = (questionIds : string[], body : AttemptSaveBodyType) : AttemptSaveType => {
    const ids = new Set(questionIds);
    const answers : Record<string, number | string> = {};
    const selfMarks : Record<string, boolean> = {};

    for (const [ id, value ] of Object.entries(body.answers ?? {})) {
        if (!ids.has(id)) continue;

        if (Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 10) answers[id] = value as number;
        else if (typeof value === 'string' && value.trim()) answers[id] = value.slice(0, 2000);
    }

    for (const [ id, value ] of Object.entries(body.selfMarks ?? {})) {
        if (ids.has(id) && typeof value === 'boolean') selfMarks[id] = value;
    }

    return {
        answers,
        flags : (Array.isArray(body.flags) ? body.flags : []).filter((id) : id is string => typeof id === 'string' && ids.has(id)),
        selfMarks,
        elapsedSec : Math.max(0, Math.min(86400, Math.floor(Number(body.elapsedSec) || 0))),
        currentNo : Math.max(1, Math.min(questionIds.length, Math.floor(Number(body.currentNo) || 1))),
    };
};
