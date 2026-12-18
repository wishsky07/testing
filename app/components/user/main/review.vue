<script setup lang="ts">
import { SUBJECTS_2020 } from '~/constants/exam';
import type { RecentWrongType, StatsType } from '~/types/exam';

/**
 * 첫 화면 과목별 정답률과 오답
 * @description
 *  - 영문 작은 제목(REVIEW) · 제목 · 설명 아래 두 카드를 나란히 놓는다(휴대폰은 위아래)
 *  - 왼쪽 「과목별 정답률」 — 필기 과목마다 정답률 막대. 40%(과락 기준) 자리에 회색 점선, 55% 아래 과목은 옅은 파랑 막대.
 *    2020년 기준 과목은 이름 위에 「N과목」 을 붙인다. 아래 상자에 정답률이 가장 낮은 과목과 「이 과목만 20문제 풀기」 단추(그 과목 무작위 20문항, 풀기 방법 선택 창)
 *  - 오른쪽 「최근 오답」 — 다시 풀 문제 가운데 최근에 틀린 넷. 과목 칩 · 어느 시험지 몇 번 · 문제 한 줄(두 줄까지) · 틀린 횟수 · 「다시 보기」(오답노트에서 그 문항을 펼침)
 *  - 아직 기록이 없으면 카드마다 안내 글을 보인다
 * @author ky
 */

const props = defineProps<{ rates : StatsType['subjectRates']; wrongs : RecentWrongType[] }>();

const { open } = useStartExam();

const weakest = computed(() => {
    const list = props.rates.filter(one => SUBJECTS_2020.includes(one.subject));

    return list.length ? list.reduce((low, one) => (one.rate < low.rate ? one : low)) : null;
});

const subjectNo = (name : string) : number => SUBJECTS_2020.indexOf(name) + 1;
</script>

<template>
    <section class="testing-user-main-review-wrap">
        <div class="testing-user-main-review-box">
            <div class="testing-user-common-section-head-box">
                <div class="testing-user-common-section-text-box">
                    <p class="testing-user-common-eyebrow-text">Review</p>
                    <h2 class="testing-user-common-section-title">과목별 정답률과 오답</h2>
                    <p class="testing-user-common-section-desc">정답률이 낮은 과목부터 다시 풀면 과락을 줄일 수 있습니다.</p>
                </div>
            </div>

            <a-row :gutter="[ 24, 24 ]">
                <a-col :xs="24" :lg="12">
                    <div class="testing-user-common-card-box testing-user-main-review-card">
                        <div class="testing-user-common-card-head-box">
                            <h3 class="testing-user-common-card-title">과목별 정답률</h3>
                            <div class="testing-user-common-legend-box">
                                <span class="testing-user-common-legend-item"><i class="testing-user-common-legend-gray" />과락 기준 40%</span>
                            </div>
                        </div>

                        <template v-if="rates.length">
                            <div class="testing-user-main-review-bar-list">
                                <div v-for="one in rates" :key="one.subject" class="testing-user-main-review-bar-row">
                                    <span class="testing-user-main-review-bar-name">
                                        <small v-if="subjectNo(one.subject)">{{ subjectNo(one.subject) }}과목</small>
                                        {{ one.subject }}
                                    </span>
                                    <span class="testing-user-main-review-bar-track">
                                        <i :class="{ 'testing-user-main-review-bar-low' : one.rate < 55 }" :style="{ width : `${one.rate}%` }" />
                                        <b />
                                    </span>
                                    <span class="testing-user-main-review-bar-value">{{ one.rate }}%</span>
                                </div>
                            </div>
                            <div v-if="weakest" class="testing-user-main-review-weak-box">
                                <span>정답률이 가장 낮은 과목은 <b>{{ subjectNo(weakest.subject) }}과목 {{ weakest.subject }}</b>입니다.</span>
                                <button type="button" class="testing-user-common-row-button testing-user-common-row-button-navy" @click="open(subjectTarget(weakest.subject))">
                                    이 과목만 20문제 풀기
                                </button>
                            </div>
                        </template>
                        <a-empty v-else description="필기 시험을 풀면 과목별 정답률이 나옵니다." class="testing-user-common-empty-box" />
                    </div>
                </a-col>

                <a-col :xs="24" :lg="12">
                    <div class="testing-user-common-card-box testing-user-main-review-card">
                        <div class="testing-user-common-card-head-box">
                            <h3 class="testing-user-common-card-title">최근 오답</h3>
                            <NuxtLink to="/wrong" class="testing-user-common-more-button testing-user-common-more-button-small">
                                오답노트 전체보기
                                <UserCommonIcon name="right" :size="16" :stroke="2.2" />
                            </NuxtLink>
                        </div>

                        <ul v-if="wrongs.length" class="testing-user-main-review-wrong-list">
                            <li v-for="one in wrongs" :key="one.questionId" class="testing-user-main-review-wrong-item">
                                <div class="testing-user-main-review-wrong-text-box">
                                    <p class="testing-user-main-review-wrong-meta">
                                        <span class="testing-user-common-chip">{{ subjectNo(one.subject) ? `${subjectNo(one.subject)}과목 ` : '' }}{{ one.subject }}</span>
                                        {{ one.origin.replace(' 필기 기출', '') }}
                                    </p>
                                    <p class="testing-user-main-review-wrong-question">{{ one.text }}</p>
                                </div>
                                <div class="testing-user-main-review-wrong-action-box">
                                    <span class="testing-user-main-review-wrong-count">{{ one.wrongCount }}번 틀림</span>
                                    <NuxtLink :to="{ path : '/wrong', query : { focus : one.questionId } }" class="testing-user-common-row-button">다시 보기</NuxtLink>
                                </div>
                            </li>
                        </ul>
                        <a-empty v-else description="아직 틀린 문제가 없습니다." class="testing-user-common-empty-box" />
                    </div>
                </a-col>
            </a-row>
        </div>
    </section>
</template>
