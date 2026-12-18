<script setup lang="ts">
import { SYLLABUS_LABEL } from '~/constants/exam';
import type { SetListRowType } from '~/types/exam';

/**
 * 시험지 목록
 * @description
 *  - 시험지(회차 · 연습문제) 목록을 줄마다 떨어진 상자(행 박스)로 그린다. 첫 줄은 남색 옅은 바탕의 항목 이름 줄이다
 *  - 칸은 왼쪽부터 시험지 이름 · 시험일 · 출제기준 · 문항 수 · 나의 최고 점수(합격선 통과 · 미달) · 최근 풀이 · 상태 · 단추
 *  - 상태 — 풀던 응시가 있으면 「N / 전체 풀이 중」 과 진행 막대, 다 풀었으면 「완료」, 아니면 「풀지 않음」
 *  - 단추 — 풀던 응시가 있으면 「이어서 풀기」(남색), 다 푼 적이 있으면 「다시 풀기」, 아니면 「풀기」. 누르면 풀기 방법 선택 창을 연다(setTarget)
 *  - limit 을 주면 그만큼만 보이고 아래에 「N개 모두 보기」 단추를 둔다. 누르면 나머지를 펼친다
 *  - 휴대폰 화면에서는 이름 줄을 숨기고, 줄마다 이름 · 한 줄 요약(최고 점수 · 문항 수) · 단추만 남긴다
 *  - 목록이 비면 「등록된 시험지가 없습니다.」 를 보인다
 * @author ky
 */

const props = defineProps<{ rows : SetListRowType[]; limit? : number }>();

const { open } = useStartExam();

const expanded = ref<boolean>(false);

const shown = computed<SetListRowType[]>(() => (props.limit && !expanded.value ? props.rows.slice(0, props.limit) : props.rows));

const summary = (row : SetListRowType) : string => {
    const state = row.doing ? `${row.doing.answered} / ${row.doing.total} 풀이 중` : row.best !== null ? `최고 ${formatScore(row.best)}점` : '풀지 않음';

    return `${state} · ${row.count}문항`;
};
</script>

<template>
    <div class="testing-user-common-exam-wrap">
        <div v-if="rows.length" class="testing-user-common-exam-list-box">
            <div class="testing-user-common-exam-row-box testing-user-common-exam-row-head">
                <span>시험지</span>
                <span>시험일</span>
                <span>출제기준</span>
                <span>문항</span>
                <span>나의 최고 점수</span>
                <span>최근 풀이</span>
                <span>상태</span>
                <span />
            </div>

            <div v-for="row in shown" :key="row.id" class="testing-user-common-exam-row-box">
                <span class="testing-user-common-exam-row-title">
                    {{ row.title }}
                    <span v-if="row.category === 'practice'" class="testing-user-common-chip testing-user-common-chip-line">연습문제</span>
                </span>
                <span class="testing-user-common-exam-row-mobile">{{ summary(row) }}</span>
                <span class="testing-user-common-exam-row-date">{{ row.examDate ? formatDate(row.examDate) : '-' }}</span>
                <span class="testing-user-common-exam-row-chip">
                    <span class="testing-user-common-chip" :class="{ 'testing-user-common-chip-gray' : row.syllabus === 'old' }">{{ SYLLABUS_LABEL[row.syllabus] }}</span>
                </span>
                <span class="testing-user-common-exam-row-count">{{ row.count }}문항</span>
                <span class="testing-user-common-exam-row-score">
                    <template v-if="row.best !== null">
                        <b class="testing-user-common-exam-row-score-value">{{ formatScore(row.best) }}점</b>
                        <span class="testing-user-common-chip" :class="{ 'testing-user-common-chip-gray' : !row.bestPassed }">{{ row.bestPassed ? '합격선 통과' : '합격선 미달' }}</span>
                    </template>
                    <span v-else class="testing-user-common-exam-row-none">-</span>
                </span>
                <span class="testing-user-common-exam-row-last">{{ row.lastAt ? formatDate(row.lastAt).slice(5) : '-' }}</span>
                <span class="testing-user-common-exam-row-state">
                    <template v-if="row.doing">
                        <span class="testing-user-common-exam-row-doing">{{ row.doing.answered }} / {{ row.doing.total }} 풀이 중</span>
                        <span class="testing-user-common-progress-bar"><i :style="{ width : `${Math.round(row.doing.answered / row.doing.total * 100)}%` }" /></span>
                    </template>
                    <span v-else-if="row.best !== null">완료</span>
                    <span v-else class="testing-user-common-exam-row-none">풀지 않음</span>
                </span>
                <span class="testing-user-common-exam-row-action">
                    <button
                        type="button"
                        class="testing-user-common-row-button"
                        :class="row.doing ? 'testing-user-common-row-button-main' : row.best === null ? 'testing-user-common-row-button-navy' : ''"
                        @click="open(setTarget(row))"
                    >
                        {{ row.doing ? '이어서 풀기' : row.best !== null ? '다시 풀기' : '풀기' }}
                    </button>
                </span>
            </div>
        </div>

        <a-empty v-else description="등록된 시험지가 없습니다." class="testing-user-common-empty-box" />

        <button v-if="limit && rows.length > limit && !expanded" type="button" class="testing-user-common-all-button" @click="expanded = true">
            {{ rows.length }}개 모두 보기
            <UserCommonIcon name="down" :size="18" :stroke="2.2" />
        </button>
    </div>
</template>
