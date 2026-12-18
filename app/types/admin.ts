import type { ExamKindType, SyllabusType } from '~/types/exam';

/**
 * 문제 관리 화면 자료 모양
 * @description
 *  - AdminSetType — 시험지 하나(구분 · 종류 · 이름 · 연도 · 회차 · 시험일 · 출제기준 · 과목 · 제한 시간 · 출처 메모 · 정렬 순서 · 공개 여부 · 문항 수)
 *  - AdminQuestionType — 문항 하나. 문제 · 보기는 저장된 HTML 그대로(그림은 {{img}}/ 주소)
 *  - AdminQuestionFormType — 문항 등록 · 수정 창의 입력값
 *  - AdminBulkRowType — 일괄 등록에서 엑셀 한 줄을 읽은 값. line 은 엑셀의 줄 번호, error 에 그 줄의 잘못된 점을 적는다(없으면 빈 글)
 * @author ky
 */

export type AdminSetType = {
    id : string;
    kind : ExamKindType;
    category : 'past' | 'practice';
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

export type AdminQuestionType = {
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

export type AdminQuestionFormType = {
    id : string | null;
    no : number | null;
    subject : string | undefined;
    qtype : 'choice' | 'short';
    body : string;
    choices : string[];
    answer : number[];
    answerText : string[];
    explanation : string;
};

export type AdminBulkRowType = {
    line : number;
    no : number | null;
    subject : string;
    qtype : 'choice' | 'short';
    body : string;
    choices : string[];
    answer : number[];
    answerText : string[];
    explanation : string;
    error : string;
};
