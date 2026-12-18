import sanitizeHtml from 'sanitize-html';

/**
 * 문제 HTML 다루기
 * @description
 *  - 문제 · 보기는 짧은 HTML 이다(줄바꿈 · 그림 · 위 · 아래 첨자 · 굵게 · 코드 · 표). 화면은 v-html 로 그린다
 *  - 그림은 DB 에 {{img}}/<경로> 로 적어 둔다. IMAGE_BASE — 화면에 보낼 때 {{img}} 를 그림 창구 주소(/api/v1/exam/image)로 바꾼다(toView)
 *  - cleanQuestionHtml — 관리자가 입력한 문제 · 보기를 저장하기 전에 거른다. 위 태그만 남기고 스크립트 · 이벤트 속성 · 바깥 주소 그림을 지운다.
 *    그림은 {{img}}/ 로 시작하는 주소만 남긴다(관리자가 올린 그림 · 기출 그림)
 *  - toPlain — 목록에 한 줄로 보일 글. 태그를 지우고 공백을 하나로 줄인다
 * @author ky
 */

export const IMAGE_BASE = '/api/v1/exam/image';

const OPTIONS : sanitizeHtml.IOptions = {
    allowedTags : [ 'br', 'img', 'sub', 'sup', 'b', 'strong', 'i', 'em', 'u', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'p', 'span' ],
    allowedAttributes : {
        img : [ 'src', 'alt', 'width', 'height' ],
        td : [ 'colspan', 'rowspan' ],
        th : [ 'colspan', 'rowspan' ],
    },
    allowedSchemes : [],
    allowedSchemesAppliedToAttributes : [ 'href', 'cite' ],
    exclusiveFilter : frame => frame.tag === 'img' && !String(frame.attribs.src ?? '').startsWith('{{img}}/'),
};

export const cleanQuestionHtml = (html : string) : string => sanitizeHtml(String(html ?? ''), OPTIONS).trim();

export const toView = (html : string) : string => String(html ?? '').replaceAll('{{img}}', IMAGE_BASE);

export const toPlain = (html : string) : string =>
    String(html ?? '')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<img[^>]*>/gi, '[그림]')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
