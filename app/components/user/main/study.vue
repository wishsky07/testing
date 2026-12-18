<script setup lang="ts">
import type { HomeType, StatsType } from '~/types/exam';

/**
 * 첫 화면 나의 학습 현황
 * @description
 *  - 영문 작은 제목(MY STUDY) · 제목 · 설명(합격 기준)과 오른쪽 「나의 기록 전체보기」 단추(나의 기록 화면)
 *  - 왼쪽 카드 — 필기 점수 추이 그래프(최근 10회, 합격선 60점 점선). 아직 다 푼 시험이 없으면 안내 글
 *  - 오른쪽 작은 칸 넷(두 줄 두 칸) — 응시 횟수(이번 주 횟수) · 평균 점수(최근 10회) · 최고 점수(그 응시 이름) · 오답노트(다시 풀 문제 수, 다시 맞힌 수). 칸마다 3D 아이콘
 *  - 휴대폰 화면에서는 그래프 카드 아래에 작은 칸이 두 줄 두 칸으로 놓인다
 * @author ky
 */

const props = defineProps<{ stats : StatsType; wrong : HomeType['wrong'] }>();

const bestTitle = computed<string>(() => (props.stats.best?.title ?? '').replace(' 필기 기출', '').replace('필기 ', ''));
</script>

<template>
    <section class="testing-user-main-study-wrap">
        <div class="testing-user-main-study-box">
            <div class="testing-user-common-section-head-box">
                <div class="testing-user-common-section-text-box">
                    <p class="testing-user-common-eyebrow-text">My Study</p>
                    <h2 class="testing-user-common-section-title">나의 학습 현황</h2>
                    <p class="testing-user-common-section-desc">최근 10번 응시한 필기 점수입니다. 합격 기준은 과목마다 40점 이상, 평균 60점 이상입니다.</p>
                </div>
                <NuxtLink to="/record" class="testing-user-common-more-button">
                    나의 기록 전체보기
                    <UserCommonIcon name="right" :size="18" :stroke="2.2" />
                </NuxtLink>
            </div>

            <a-row :gutter="[ 24, 24 ]">
                <a-col :xs="24" :xl="15">
                    <div class="testing-user-common-card-box testing-user-main-study-chart-card">
                        <div class="testing-user-common-card-head-box">
                            <h3 class="testing-user-common-card-title">점수 추이</h3>
                            <div class="testing-user-common-legend-box">
                                <span class="testing-user-common-legend-item"><i class="testing-user-common-legend-line" />평균 점수</span>
                                <span class="testing-user-common-legend-item"><i class="testing-user-common-legend-dash" />합격선 60점</span>
                            </div>
                        </div>
                        <UserCommonScorechart :points="stats.trend" empty="아직 다 푼 필기 시험이 없습니다. 시험을 풀면 점수 추이가 여기에 쌓입니다." />
                    </div>
                </a-col>
                <a-col :xs="24" :xl="9">
                    <a-row :gutter="[ { xs : 12, md : 20 }, { xs : 12, md : 20 } ]" class="testing-user-main-study-stat-row">
                        <a-col :span="12">
                            <div class="testing-user-main-study-stat-box">
                                <img :src="icon3d('clipboard')" alt="" class="testing-user-main-study-stat-icon">
                                <p class="testing-user-main-study-stat-label">응시 횟수</p>
                                <strong class="testing-user-main-study-stat-value">{{ stats.count }}<small>회</small></strong>
                                <em class="testing-user-main-study-stat-note">이번 주 {{ stats.thisWeek }}회</em>
                            </div>
                        </a-col>
                        <a-col :span="12">
                            <div class="testing-user-main-study-stat-box">
                                <img :src="icon3d('chart')" alt="" class="testing-user-main-study-stat-icon">
                                <p class="testing-user-main-study-stat-label">평균 점수</p>
                                <strong class="testing-user-main-study-stat-value">{{ formatScore(stats.average) }}<small>점</small></strong>
                                <em class="testing-user-main-study-stat-note">최근 10회</em>
                            </div>
                        </a-col>
                        <a-col :span="12">
                            <div class="testing-user-main-study-stat-box">
                                <img :src="icon3d('medal')" alt="" class="testing-user-main-study-stat-icon">
                                <p class="testing-user-main-study-stat-label">최고 점수</p>
                                <strong class="testing-user-main-study-stat-value">{{ formatScore(stats.best?.score) }}<small>점</small></strong>
                                <em class="testing-user-main-study-stat-note">{{ bestTitle || '-' }}</em>
                            </div>
                        </a-col>
                        <a-col :span="12">
                            <div class="testing-user-main-study-stat-box">
                                <img :src="icon3d('note')" alt="" class="testing-user-main-study-stat-icon">
                                <p class="testing-user-main-study-stat-label">오답노트</p>
                                <strong class="testing-user-main-study-stat-value">{{ wrong.active }}<small>문항</small></strong>
                                <em class="testing-user-main-study-stat-note">다시 맞힘 {{ wrong.resolved }}</em>
                            </div>
                        </a-col>
                    </a-row>
                </a-col>
            </a-row>
        </div>
    </section>
</template>
