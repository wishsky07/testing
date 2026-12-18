/**
 * 입력 확인 공용
 * @description
 *  - 창구마다 받은 값을 확인할 때 같이 쓰는 작은 도구다
 *  - isUuid — 문항 · 시험지 · 응시 번호(uuid) 모양인지. 아니면 DB 에 묻지 않고 바로 없는 것으로 본다
 *  - readId — 주소의 번호를 읽는다. uuid 가 아니면 404(notFound 문구)
 *  - fail — 400 오류(입력이 잘못됨)를 한글 문구로 만든다
 *  - readText — 앞뒤 공백을 뗀 글. 최대 길이를 넘으면 400
 *  - readInt — 정수. 범위를 벗어나면 400
 *  - 안내 문구의 조사(을/를 · 은/는)는 항목 이름의 마지막 글자 받침에 맞춘다(josa)
 * @author ky
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const josa = (word : string, withFinal : string, withoutFinal : string) : string => {
    const code = word.charCodeAt(word.length - 1) - 0xac00;
    const final = code >= 0 && code <= 11171 ? code % 28 !== 0 : false;

    return `${word}${final ? withFinal : withoutFinal}`;
};

export const isUuid = (value : unknown) : value is string => typeof value === 'string' && UUID.test(value);

export const fail = (text : string) => createError({ statusCode : 400, message : text });

export const readId = (value : unknown, notFound : string) : string => {
    if (!isUuid(value)) throw createError({ statusCode : 404, message : notFound });

    return value;
};

export const readText = (value : unknown, label : string, max : number, required = true) : string => {
    const result = typeof value === 'string' ? value.trim() : '';

    if (required && !result) throw fail(`${josa(label, '을', '를')} 입력해 주세요.`);
    if (result.length > max) throw fail(`${josa(label, '은', '는')} ${max}자까지 입력할 수 있습니다.`);

    return result;
};

export const readInt = (value : unknown, label : string, min : number, max : number) : number => {
    const result = Number(value);

    if (!Number.isInteger(result) || result < min || result > max) throw fail(`${josa(label, '은', '는')} ${min} ~ ${max} 사이 숫자로 입력해 주세요.`);

    return result;
};
