import type { ExamModeType, SyllabusType } from '~/types/exam';

/**
 * 시험 화면 기준값
 * @description
 *  - SITE_NAME — 사이트 이름(머리 · 바닥 · 탭 제목)
 *  - USER_MENUS — 대메뉴 다섯(필기 기출 · 실기 연습 · 2027 모의고사 · 오답노트 · 나의 기록). 머리 대메뉴와 휴대폰 메뉴 서랍이 함께 쓴다. key 는 화면 주소의 첫 마디
 *  - SUBJECTS_2020 — 2020 ~ 2026년 필기 5과목. SUBJECTS_2027 — 2027 ~ 2029년 필기 4과목(소프트웨어 설계가 빠지고 소프트웨어 개발로 합쳐짐)
 *  - SYLLABUS_LABEL — 출제기준 이름(2019년 이전 기준 · 2020년 기준 5과목 · 2027 기준 4과목)
 *  - MODE_LABEL · MODE_DESC — 실전 · 연습 모드 이름과 설명(풀기 방법 선택 창)
 *  - SOURCE_LABEL — 응시를 만든 방법 이름(나의 기록 목록의 구분)
 *  - PASS_SUBJECT_MIN · PASS_AVERAGE — 합격 기준(필기 과목마다 40점 이상 · 평균 60점 이상, 실기 60점 이상)
 *  - MOCK — 2027 기준 모의고사(4과목 80문항 · 2시간)
 * @author ky
 */

export const SITE_NAME = '정처기 기출노트';

export const USER_MENUS = [
    { key : 'written', label : '필기 기출', to : '/written' },
    { key : 'practical', label : '실기 연습', to : '/practical' },
    { key : 'mock', label : '2027 모의고사', to : '/mock' },
    { key : 'wrong', label : '오답노트', to : '/wrong' },
    { key : 'record', label : '나의 기록', to : '/record' },
];

export const SUBJECTS_2020 = [ '소프트웨어 설계', '소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리' ];

export const SUBJECTS_2027 = [ '소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리' ];

export const SYLLABUS_LABEL : Record<SyllabusType, string> = {
    old : '2019년 이전 기준',
    2020 : '2020년 기준 5과목',
    2027 : '2027 기준 4과목',
};

export const MODE_LABEL : Record<ExamModeType, string> = {
    real : '실전 모드',
    practice : '연습 모드',
};

export const MODE_DESC : Record<ExamModeType, string> = {
    real : '시험 시간 안에 모두 풀고 제출하면 과목별 점수와 합격 여부를 바로 확인합니다.',
    practice : '시간 제한 없이 한 문제씩 풀고, 고르는 즉시 정답과 해설을 확인합니다.',
};

export const SOURCE_LABEL : Record<string, string> = {
    set : '회차',
    mock2027 : '모의고사',
    subject : '과목별',
    random : '랜덤',
    wrong : '오답',
    retry : '다시 풀기',
};

export const PASS_SUBJECT_MIN = 40;
export const PASS_AVERAGE = 60;

export const MOCK = { count : 80, minutes : 120 };
