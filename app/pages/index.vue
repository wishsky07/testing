<script setup lang="ts">
import type { HomeType } from '~/types/exam';

/**
 * 사용자 첫 화면
 * @description
 *  - 로그인한 사람의 학습 첫 화면이다. 서버(/exam/home)에서 한 번에 받은 값으로 위에서 아래로 네 영역을 놓는다
 *  - 큰 영역(hero.vue) — 소개 · 그림 카드 · 이어서 풀기 카드 · 바로가기 카드 넷
 *  - 나의 학습 현황(study.vue) — 필기 점수 추이 그래프 · 응시 횟수 · 평균 · 최고 점수 · 오답노트 수
 *  - 회차별 기출문제(exams.vue) — 필기 기출 · 실기 연습 · 2027 모의고사 탭과 목록
 *  - 과목별 정답률과 오답(review.vue) — 과목별 정답률 막대 · 가장 낮은 과목 풀기 · 최근 오답 넷
 *  - 받기 전에는 가운데 불러오는 표시(a-spin)만 보인다
 * @author ky
 */

const home = ref<HomeType | null>(null);

onMounted(async () => {
    home.value = await useApi().get<HomeType>('/exam/home');
});
</script>

<template>
    <div class="testing-user-main-wrap">
        <template v-if="home">
            <UserMainHero :resume="home.resume" :totals="home.totals" />
            <UserMainStudy :stats="home.stats" :wrong="home.wrong" />
            <UserMainExams :sets="home.sets" :mocks="home.mocks" />
            <UserMainReview :rates="home.stats.subjectRates" :wrongs="home.wrong.recent" />
        </template>
        <div v-else class="testing-user-common-loading-box">
            <a-spin size="large" />
        </div>
    </div>
</template>
