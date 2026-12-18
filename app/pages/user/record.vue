<script setup lang="ts">
import { SITE_NAME, SOURCE_LABEL } from '~/constants/exam';
import type { AttemptListRowType, ExamKindType, StatsType } from '~/types/exam';

/**
 * 나의 기록 화면
 * @description
 *  - 주소 /record. 맨 위 서브페이지 제목 영역(차트 3D 아이콘 · 「나의 기록」 · 설명)
 *  - 필기 · 실기 탭 — 고르면 그 종류의 통계 · 응시 목록을 다시 받는다
 *  - 작은 칸 넷 — 응시 횟수 · 이번 주 응시 · 최근 10회 평균 · 최고 점수(그 시험 이름)
 *  - 점수 추이 카드(scorechart.vue — 최근 10회, 60점 합격선) · 과목별 정답률 카드(막대와 40% 과락선, 40% 미만은 붉게)
 *  - 응시 기록 — 구분 거르기(전체 · 회차 · 모의고사 · 과목별 · 랜덤 · 오답 · 다시 풀기)와 응시 목록(attemptlist.vue, 이어서 풀기 · 결과 보기 · 삭제)
 *    삭제하면 「삭제하시겠습니까?」 를 물은 뒤 지우고 통계와 목록을 다시 받는다
 * @author ky
 */

useHead({ title : `나의 기록 — ${SITE_NAME}` });

const kind = ref<ExamKindType>('written');
const source = ref<string>('all');
const rows = ref<AttemptListRowType[]>([]);
const stats = ref<StatsType | null>(null);
const loading = ref<boolean>(true);

const sourceOptions = computed(() => [
    { value : 'all', label : `전체 ${rows.value.length}` },
    ...Object.entries(SOURCE_LABEL)
        .map(([ value, label ]) => ({ value, label, count : rows.value.filter(one => one.source === value).length }))
        .filter(one => one.count)
        .map(one => ({ value : one.value, label : `${one.label} ${one.count}` })),
]);

const shown = computed<AttemptListRowType[]>(() => (source.value === 'all' ? rows.value : rows.value.filter(one => one.source === source.value)));

const tiles = computed(() => [
    { icon : 'clipboard', label : '응시 횟수', value : String(stats.value?.count ?? 0), unit : '회' },
    { icon : 'calendar', label : '이번 주 응시', value : String(stats.value?.thisWeek ?? 0), unit : '회' },
    { icon : 'chart', label : '최근 10회 평균', value : formatScore(stats.value?.average), unit : stats.value?.average === null ? '' : '점' },
    { icon : 'medal', label : '최고 점수', value : formatScore(stats.value?.best?.score), unit : stats.value?.best ? '점' : '', sub : stats.value?.best?.title },
]);

const load = async () => {
    loading.value = true;

    try {
        const res = await useApi().get<{ list : AttemptListRowType[]; stats : StatsType }>('/attempt/list', { kind : kind.value });
        rows.value = res.list;
        stats.value = res.stats;
    } catch {
        return;
    } finally {
        loading.value = false;
    }
};

const onRemove = async (row : AttemptListRowType) => {
    await useApi().post(`/attempt/delete/${row.id}`);
    await load();
};

watch(kind, () => {
    source.value = 'all';
    load();
});

watch(sourceOptions, options => {
    if (!options.some(one => one.value === source.value)) source.value = 'all';
});

onMounted(load);
</script>

<template>
    <div class="testing-user-record-wrap">
        <UserCommonSubtop
            title="나의 기록"
            sub="응시 기록 · 점수 추이 · 과목별 정답률"
            desc="채점을 마친 시험만 통계에 들어갑니다. 연습 모드로 푼 시험도 함께 셉니다."
            :icon="icon3d('chart')"
        >
            <template #side>
                <div class="testing-user-common-tab-box" role="tablist" aria-label="필기 · 실기">
                    <button
                        v-for="one in [ { key : 'written', label : '필기' }, { key : 'practical', label : '실기' } ]"
                        :key="one.key"
                        type="button"
                        role="tab"
                        :aria-selected="kind === one.key"
                        class="testing-user-common-tab-button"
                        :class="{ 'testing-user-common-tab-button-active' : kind === one.key }"
                        @click="kind = one.key as ExamKindType"
                    >
                        {{ one.label }}
                    </button>
                </div>
            </template>
        </UserCommonSubtop>

        <section class="testing-user-record-body-wrap">
            <div class="testing-user-record-body-box">
                <a-spin :spinning="loading">
                    <a-row :gutter="[ { xs : 12, md : 20 }, { xs : 12, md : 20 } ]">
                        <a-col v-for="tile in tiles" :key="tile.label" :xs="12" :lg="6">
                            <div class="testing-user-wrong-tile-box">
                                <img :src="icon3d(tile.icon)" alt="" class="testing-user-wrong-tile-icon">
                                <span class="testing-user-wrong-tile-text-box">
                                    <span class="testing-user-wrong-tile-label">{{ tile.label }}</span>
                                    <strong class="testing-user-wrong-tile-value">{{ tile.value }}<small>{{ tile.unit }}</small></strong>
                                    <span v-if="tile.sub" class="testing-user-wrong-tile-sub">{{ tile.sub }}</span>
                                </span>
                            </div>
                        </a-col>
                    </a-row>

                    <a-row :gutter="[ 24, 24 ]" class="testing-user-record-chart-row">
                        <a-col :xs="24" :xl="15">
                            <div class="testing-user-common-card-box">
                                <div class="testing-user-common-card-head-box">
                                    <h3 class="testing-user-common-card-title">점수 추이</h3>
                                    <span class="testing-user-common-card-sub">최근 10회 · 합격선 60점</span>
                                </div>
                                <UserCommonScorechart :points="stats?.trend ?? []" empty="채점을 마친 시험이 아직 없습니다." />
                            </div>
                        </a-col>
                        <a-col :xs="24" :xl="9">
                            <div class="testing-user-common-card-box">
                                <div class="testing-user-common-card-head-box">
                                    <h3 class="testing-user-common-card-title">과목별 정답률</h3>
                                    <span class="testing-user-common-card-sub">과락선 40%</span>
                                </div>
                                <ul v-if="stats?.subjectRates.length" class="testing-user-common-rate-list">
                                    <li v-for="one in stats.subjectRates" :key="one.subject" class="testing-user-common-rate-item" :class="{ 'testing-user-common-rate-item-low' : one.rate < 40 }">
                                        <span class="testing-user-common-rate-head-box">
                                            <span class="testing-user-common-rate-name">{{ one.subject }}</span>
                                            <b class="testing-user-common-rate-value">{{ formatScore(one.rate) }}%</b>
                                        </span>
                                        <span class="testing-user-common-rate-bar">
                                            <i class="testing-user-common-rate-fill" :style="{ width : `${one.rate}%` }" />
                                            <i class="testing-user-common-rate-line" />
                                        </span>
                                        <small class="testing-user-common-rate-count">{{ one.correct }} / {{ one.total }}문항</small>
                                    </li>
                                </ul>
                                <a-empty v-else description="채점을 마친 시험이 아직 없습니다." class="testing-user-common-empty-box" />
                            </div>
                        </a-col>
                    </a-row>

                    <div class="testing-user-common-section-head-box testing-user-record-list-head">
                        <div class="testing-user-common-section-text-box">
                            <p class="testing-user-common-eyebrow-text">History</p>
                            <h2 class="testing-user-common-section-title testing-user-exam-list-title">응시 기록</h2>
                        </div>
                        <a-segmented v-if="rows.length" v-model:value="source" :options="sourceOptions" class="testing-user-record-source-segmented" />
                    </div>
                    <UserCommonAttemptlist :rows="shown" removable empty="아직 응시 기록이 없습니다." @remove="onRemove" />
                </a-spin>
            </div>
        </section>
    </div>
</template>
