<script setup lang="ts">
import { SITE_NAME, SUBJECTS_2020 } from '~/constants/exam';
import type { SetListRowType } from '~/types/exam';

/**
 * 필기 기출 화면
 * @description
 *  - 주소 /written. 맨 위 서브페이지 제목 영역(책 3D 아이콘 · 「필기 기출」 · 회차 수 · 설명)
 *  - 빠르게 풀기 카드 셋(a-row 세 칸, 휴대폰은 한 칸씩)
 *    - 과목별 풀기 — 과목(2020년 기준 5과목) · 문항 수(10 · 20 · 40)를 고르고 「풀기」. 그 과목 기출에서 무작위로 고른다
 *    - 랜덤 풀기 — 문항 수를 고르고 「풀기」. 2020년 기준 이후 필기 전체에서 무작위로 고른다
 *    - 2027 모의고사 — 4과목 80문항 · 2시간 안내와 「풀기」
 *    - 「풀기」 는 모두 풀기 방법 선택 창(실전 · 연습)을 연다
 *  - 시험지 목록 — 탭(전체 · 기출 · 연습문제, 탭마다 개수)과 필기 시험지 목록(examlist.vue). 회차를 누르면 풀기 방법 선택 창이 열린다
 * @author ky
 */

useHead({ title : `필기 기출 — ${SITE_NAME}` });

const { open } = useStartExam();

const rows = ref<SetListRowType[]>([]);
const loaded = ref<boolean>(false);
const tab = ref<'all' | 'past' | 'practice'>('all');
const subject = ref<string>(SUBJECTS_2020[0]!);
const subjectCount = ref<number>(20);
const randomCount = ref<number>(20);

const countOptions = [ 10, 20, 40 ].map(value => ({ value, label : `${value}문항` }));
const subjectOptions = SUBJECTS_2020.map((value, index) => ({ value, label : `${index + 1}과목 ${value}` }));

const past = computed<SetListRowType[]>(() => rows.value.filter(one => one.category === 'past'));
const practice = computed<SetListRowType[]>(() => rows.value.filter(one => one.category === 'practice'));
const shown = computed<SetListRowType[]>(() => (tab.value === 'past' ? past.value : tab.value === 'practice' ? practice.value : rows.value));

const tabs = computed(() => [
    { key : 'all' as const, label : '전체', count : rows.value.length },
    { key : 'past' as const, label : '기출', count : past.value.length },
    { key : 'practice' as const, label : '연습문제', count : practice.value.length },
]);

const pastQuestions = computed<number>(() => past.value.reduce((sum, one) => sum + one.count, 0));

onMounted(async () => {
    rows.value = (await useApi().get<{ list : SetListRowType[] }>('/exam/sets', { kind : 'written' })).list;
    loaded.value = true;
});
</script>

<template>
    <div class="testing-user-exam-wrap">
        <UserCommonSubtop
            title="필기 기출"
            :sub="loaded ? `기출 ${past.length}회차 · ${pastQuestions.toLocaleString()}문항 · 연습문제 ${practice.length}` : ''"
            desc="회차 그대로 풀거나, 과목별 · 랜덤으로 골라 풀 수 있습니다. 2019년 기출은 예전 출제기준(5과목 구성이 다름)입니다."
            :icon="icon3d('books')"
        />

        <section class="testing-user-exam-quick-wrap">
            <div class="testing-user-exam-quick-box">
                <a-row :gutter="[ 24, 24 ]">
                    <a-col :xs="24" :lg="8">
                        <div class="testing-user-exam-quick-card">
                            <img :src="icon3d('target')" alt="" class="testing-user-exam-quick-icon">
                            <h3 class="testing-user-exam-quick-title">과목별 풀기</h3>
                            <p class="testing-user-exam-quick-desc">한 과목만 골라 집중해서 풉니다.</p>
                            <div class="testing-user-exam-quick-form-box">
                                <a-select v-model:value="subject" :options="subjectOptions" size="large" class="testing-user-exam-quick-select-wide" />
                                <a-select v-model:value="subjectCount" :options="countOptions" size="large" class="testing-user-exam-quick-select" />
                            </div>
                            <button type="button" class="testing-user-common-row-button testing-user-common-row-button-main" @click="open(subjectTarget(subject, subjectCount))">풀기</button>
                        </div>
                    </a-col>
                    <a-col :xs="24" :lg="8">
                        <div class="testing-user-exam-quick-card">
                            <img :src="icon3d('cards')" alt="" class="testing-user-exam-quick-icon">
                            <h3 class="testing-user-exam-quick-title">랜덤 풀기</h3>
                            <p class="testing-user-exam-quick-desc">2020 ~ 2022년 기출 전체에서 무작위로 섞어 풉니다.</p>
                            <div class="testing-user-exam-quick-form-box">
                                <a-select v-model:value="randomCount" :options="countOptions" size="large" class="testing-user-exam-quick-select" />
                            </div>
                            <button type="button" class="testing-user-common-row-button testing-user-common-row-button-main" @click="open(randomTarget(randomCount))">풀기</button>
                        </div>
                    </a-col>
                    <a-col :xs="24" :lg="8">
                        <div class="testing-user-exam-quick-card">
                            <img :src="icon3d('stopwatch')" alt="" class="testing-user-exam-quick-icon">
                            <h3 class="testing-user-exam-quick-title">2027 모의고사</h3>
                            <p class="testing-user-exam-quick-desc">바뀐 출제기준 4과목 80문항 · 2시간으로 풉니다.</p>
                            <div class="testing-user-exam-quick-form-box">
                                <NuxtLink to="/mock" class="testing-user-exam-quick-link">
                                    바뀌는 점 보기
                                    <UserCommonIcon name="right" :size="16" :stroke="2.2" />
                                </NuxtLink>
                            </div>
                            <button type="button" class="testing-user-common-row-button testing-user-common-row-button-main" @click="open(mockTarget())">풀기</button>
                        </div>
                    </a-col>
                </a-row>
            </div>
        </section>

        <section class="testing-user-exam-list-wrap">
            <div class="testing-user-exam-list-box">
                <div class="testing-user-common-section-head-box testing-user-exam-list-head">
                    <div class="testing-user-common-section-text-box">
                        <p class="testing-user-common-eyebrow-text">Exam List</p>
                        <h2 class="testing-user-common-section-title testing-user-exam-list-title">회차별 기출문제</h2>
                    </div>
                    <div class="testing-user-common-tab-box" role="tablist" aria-label="시험지 종류">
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
                <UserCommonExamlist v-if="loaded" :rows="shown" />
                <div v-else class="testing-user-common-loading-box"><a-spin /></div>
            </div>
        </section>
    </div>
</template>
