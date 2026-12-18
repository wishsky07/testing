/**
 * 선 아이콘 모양
 * @description
 *  - 화면 곳곳의 선 아이콘(24 × 24 칸, 선 굵기는 쓰는 쪽에서 정함) 모양을 이름별로 모은다. UserCommonIcon 이 이 모양을 그린다
 *  - 화살표(arrow · up · left · right · down) · 메뉴 · 사람 · 로그아웃 · 표시(flag) · 시계 · 확인 · 닫기 · 노트 · 그래프 · 목록 · 메모 · 다시 · 톱니 · 달력 · 책 · 격자 · 글자 · 걸러내기 · 휴지통 · 그림 · 자물쇠 · 빼기(minus) · 더하기(plus) · 업로드 · 다운로드 · 고치기(edit) · 집(home)
 * @author ky
 */

export const ICONS : Record<string, string> = {
    arrow : '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    up : '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    left : '<path d="m15 6-6 6 6 6"/>',
    right : '<path d="m9 6 6 6-6 6"/>',
    down : '<path d="m6 9 6 6 6-6"/>',
    menu : '<path d="M4 7h16M4 12h16M4 17h16"/>',
    user : '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    logout : '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="m10 16 4-4-4-4"/><path d="M14 12H4"/>',
    flag : '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    clock : '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check : '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x : '<path d="M6 6l12 12M18 6 6 18"/>',
    minus : '<path d="M6 12h12"/>',
    plus : '<path d="M12 5v14M5 12h14"/>',
    upload : '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    download : '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    edit : '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    home : '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/>',
    note : '<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    chart : '<path d="M4 20V11"/><path d="M10 20V5"/><path d="M16 20v-6"/><path d="M21 20H3"/>',
    list : '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    memo : '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    retry : '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>',
    calendar : '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    book : '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    grid : '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    text : '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    filter : '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
    trash : '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    image : '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
    lock : '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    gear : '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
};
