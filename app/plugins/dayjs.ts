import dayjs from 'dayjs';
import 'dayjs/locale/ko';

/**
 * 날짜 표기 한국어
 * @description
 *  - 요일 · 월 이름이 한국어로 나오도록 dayjs 기본 언어를 한 번만 바꿔 둔다
 *  - 화면의 날짜 · 요일 표기가 모두 이 설정을 따른다
 * @author ky
 */
export default defineNuxtPlugin(() => {
    dayjs.locale('ko');
});
