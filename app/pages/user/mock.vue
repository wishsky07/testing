<script setup lang="ts">
import { SITE_NAME } from '~/constants/exam';
import type { AttemptListRowType } from '~/types/exam';

/**
 * 2027 모의고사 화면
 * @description
 *  - 주소 /mock. 맨 위 서브페이지 제목 영역(초시계 3D 아이콘 · 「2027 기준 모의고사」 · 설명)
 *  - 바뀌는 점 카드 — 2026년까지와 2027 ~ 2029년 출제기준을 견준 표(필기 과목 · 문항 수와 시간 · 소프트웨어 개발 과목 · 빠지는 항목 · 실기). 휴대폰에서는 구분마다 위아래로 쌓아 보인다
 *  - 시작 카드 — 모의고사를 어떻게 고르는지(소프트웨어 개발은 예전 소프트웨어 설계 · 개발 문항에서) 안내와 「새 모의고사 풀기」(풀기 방법 선택 창)
 *  - 내 모의고사 목록(attemptlist.vue) — 지금까지 만든 모의고사 응시. 이어서 풀기 · 결과 보기 · 삭제. 삭제하면 목록을 다시 받는다
 * @author ky
 */

useHead({ title : `2027 모의고사 — ${SITE_NAME}` });

const { open } = useStartExam();

const rows = ref<AttemptListRowType[]>([]);
const loaded = ref<boolean>(false);

const changes = [
    { label : '필기 과목', before : '5과목 (소프트웨어 설계 · 소프트웨어 개발 · 데이터베이스 구축 · 프로그래밍 언어 활용 · 정보시스템 구축관리)', after : '4과목 (소프트웨어 개발 · 데이터베이스 구축 · 프로그래밍 언어 활용 · 정보시스템 구축관리)' },
    { label : '문항 수 · 시간', before : '100문항 · 2시간 30분', after : '80문항 · 2시간' },
    { label : '소프트웨어 개발', before : '-', after : '소프트웨어 설계의 요구사항 확인 · 화면 · 애플리케이션 · 인터페이스 설계와 소프트웨어 개발 · 개발 방법론 활용을 합침' },
    { label : '빠지는 항목', before : '-', after : '현행 시스템 분석, 데이터 입출력 구현(자료구조는 프로그래밍 언어 활용으로 옮김)' },
    { label : '실기', before : '필답형 2시간 30분', after : '변화 없음' },
];

const load = async () => {
    rows.value = (await useApi().get<{ list : AttemptListRowType[] }>('/attempt/list', { source : 'mock2027' })).list;
    loaded.value = true;
};

const onRemove = async (row : AttemptListRowType) => {
    await useApi().post(`/attempt/delete/${row.id}`);
    await load();
};

onMounted(load);
</script>

<template>
    <div class="testing-user-exam-wrap">
        <UserCommonSubtop
            title="2027 기준 모의고사"
            sub="4과목 80문항 · 2시간"
            desc="2027 ~ 2029년 필기 출제기준에 맞춰 기출에서 문항을 골라 한 회분 모의고사를 만듭니다."
            :icon="icon3d('stopwatch')"
        />

        <section class="testing-user-mock-wrap">
            <div class="testing-user-mock-box">
                <a-row :gutter="[ 24, 24 ]">
                    <a-col :xs="24" :xl="16">
                        <div class="testing-user-common-card-box">
                            <div class="testing-user-common-card-head-box">
                                <h3 class="testing-user-common-card-title">2027년부터 바뀌는 점</h3>
                                <span class="testing-user-common-chip">적용 2027. 1. 1. ~ 2029. 12. 31.</span>
                            </div>
                            <div class="testing-user-mock-table-box">
                                <table class="testing-user-mock-table">
                                    <thead>
                                        <tr>
                                            <th scope="col">구분</th>
                                            <th scope="col">2026년까지</th>
                                            <th scope="col">2027 ~ 2029년</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="one in changes" :key="one.label">
                                            <th scope="row">{{ one.label }}</th>
                                            <td data-label="2026년까지">{{ one.before }}</td>
                                            <td data-label="2027 ~ 2029년">{{ one.after }}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <p class="testing-user-mock-source">출처 : 한국산업인력공단 정보처리기사 출제기준(2027 ~ 2029) 정리 — IT위키</p>
                        </div>
                    </a-col>
                    <a-col :xs="24" :xl="8">
                        <div class="testing-user-mock-start-box">
                            <img :src="icon3d('stopwatch')" alt="" class="testing-user-mock-start-icon">
                            <p class="testing-user-common-eyebrow-text testing-user-mock-start-eyebrow">Mock Test</p>
                            <h3 class="testing-user-mock-start-title">새 모의고사 풀기</h3>
                            <ul class="testing-user-mock-start-list">
                                <li>과목마다 2020 ~ 2022년 기출과 2027 기준 연습문제에서 무작위로 20문항</li>
                                <li>소프트웨어 개발은 예전 소프트웨어 설계 · 소프트웨어 개발 문항에서 고릅니다</li>
                                <li>과목마다 40점 이상, 평균 60점 이상이면 합격입니다</li>
                            </ul>
                            <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main testing-user-mock-start-button" @click="open(mockTarget())">
                                모의고사 시작
                                <UserCommonIcon name="right" :size="18" :stroke="2.4" />
                            </button>
                        </div>
                    </a-col>
                </a-row>

                <div class="testing-user-common-section-head-box testing-user-mock-list-head">
                    <div class="testing-user-common-section-text-box">
                        <p class="testing-user-common-eyebrow-text">My Mock Test</p>
                        <h2 class="testing-user-common-section-title testing-user-exam-list-title">내 모의고사</h2>
                    </div>
                </div>
                <UserCommonAttemptlist v-if="loaded" :rows="rows" removable empty="아직 푼 모의고사가 없습니다." @remove="onRemove" />
                <div v-else class="testing-user-common-loading-box"><a-spin /></div>
            </div>
        </section>
    </div>
</template>
