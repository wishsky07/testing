<script setup lang="ts">
import type { AttemptListRowType, SetListRowType } from '~/types/exam';

/**
 * 첫 화면 회차별 기출문제
 * @description
 *  - 옅은 회색(#F4F7FC) 바탕 영역. 영문 작은 제목(EXAM LIST) · 제목 · 설명(실전 · 연습 모드)과 오른쪽 탭 셋(필기 기출 · 실기 연습 · 2027 모의고사, 탭마다 개수)
 *  - 필기 기출 · 실기 연습 탭 — 시험지 목록(examlist.vue). 7개까지 보이고 「N개 모두 보기」 로 펼친다
 *  - 2027 모의고사 탭 — 「새 모의고사 풀기」 단추와 지금까지 푼 모의고사 응시 목록(attemptlist.vue)
 *  - 휴대폰 화면에서는 탭이 제목 아래로 내려가고 옆으로 밀어 넘긴다
 * @author ky
 */

const props = defineProps<{ sets : SetListRowType[]; mocks : AttemptListRowType[] }>();

const { open } = useStartExam();

const tab = ref<'written' | 'practical' | 'mock'>('written');

const written = computed<SetListRowType[]>(() => props.sets.filter(one => one.kind === 'written'));
const practical = computed<SetListRowType[]>(() => props.sets.filter(one => one.kind === 'practical'));

const tabs = computed(() => [
    { key : 'written' as const, label : '필기 기출', count : written.value.length },
    { key : 'practical' as const, label : '실기 연습', count : practical.value.length },
    { key : 'mock' as const, label : '2027 모의고사', count : props.mocks.length },
]);
</script>

<template>
    <section class="testing-user-main-exam-wrap">
        <div class="testing-user-main-exam-box">
            <div class="testing-user-common-section-head-box">
                <div class="testing-user-common-section-text-box">
                    <p class="testing-user-common-eyebrow-text">Exam List</p>
                    <h2 class="testing-user-common-section-title">회차별 기출문제</h2>
                    <p class="testing-user-common-section-desc">회차를 고르면 실전 모드(시간 제한 · 제출 후 채점)와 연습 모드(한 문제씩 바로 채점) 중에서 고를 수 있습니다.</p>
                </div>
                <div class="testing-user-common-tab-box" role="tablist" aria-label="시험 종류">
                    <button
                        v-for="one in tabs"
                        :key="one.key"
                        type="button"
                        role="tab"
                        :aria-selected="tab === one.key"
                        class="testing-user-common-tab-button"
                        :class="{ 'testing-user-common-tab-button-active' : tab === one.key }"
                        @click="tab = one.key"
                    >
                        {{ one.label }}
                        <small class="testing-user-common-tab-count">{{ one.count }}</small>
                    </button>
                </div>
            </div>

            <UserCommonExamlist v-if="tab === 'written'" :rows="written" :limit="7" />
            <UserCommonExamlist v-else-if="tab === 'practical'" :rows="practical" :limit="7" />
            <template v-else>
                <div class="testing-user-main-exam-mock-box">
                    <p class="testing-user-main-exam-mock-text">기출에서 과목마다 20문항씩 골라 <b>4과목 80문항 · 2시간</b>으로 풉니다.</p>
                    <button type="button" class="testing-user-common-row-button testing-user-common-row-button-main" @click="open(mockTarget())">새 모의고사 풀기</button>
                </div>
                <UserCommonAttemptlist :rows="mocks.slice(0, 7)" empty="아직 푼 모의고사가 없습니다." />
            </template>
        </div>
    </section>
</template>
