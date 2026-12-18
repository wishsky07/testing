<script setup lang="ts">
import hero from '~/assets/image/user/pc/main/hero.webp';
import type { AttemptListRowType, HomeType } from '~/types/exam';

/**
 * 첫 화면 큰 영역
 * @description
 *  - 첫 화면 맨 위다. 옅은 하늘색(#F2F6FC) 바탕에 흰 물결선 두 줄이 지나가고, 아래 130px 은 흰 바탕이라 바로가기 카드가 두 바탕에 걸친다
 *  - 왼쪽 글 — 영문 작은 제목(INFORMATION PROCESSING ENGINEER) · 큰 제목(「기출」 만 파란 글씨) · 설명(기출 연도 · 문항 수는 받은 값) ·
 *    「기출 풀기 시작」(필기 기출 화면) · 「오답노트 보기」 단추 · NEW 표와 2027년 출제기준 안내
 *  - 오른쪽 그림 카드 — 3D 장면(책 · 답안지 · 초시계) 위 왼쪽 위에 「연도 필기 기출 N회차」 칩. 오른쪽 아래 모서리가 동그랗게 파여 그 안에 남색 화살표 원(필기 기출 화면으로)
 *  - 그림 카드 왼쪽 아래에 「이어서 풀기」 카드 — 가장 최근에 풀던 응시(이름 · 푼 수 · 남은 시간 · 진행 막대). 누르면 그 문제 풀이 화면으로.
 *    풀던 응시가 없으면 「2027 기준 모의고사」 추천 카드가 되고, 누르면 풀기 방법 선택 창을 연다
 *  - 아래 바로가기 카드 넷(필기 기출 · 실기 연습 · 2027 모의고사 · 오답노트) — 3D 아이콘 · 영문 작은 이름 · 이름 · 설명 · 남색 화살표 원
 *  - 휴대폰 화면에서는 글 → 그림 카드 → 이어서 풀기 카드 순으로 세로로 쌓는다. 바로가기 카드는 1200px 이상에서 한 줄 네 칸, 그보다 좁으면 두 줄 두 칸이 된다
 * @author ky
 */

const props = defineProps<{ resume : AttemptListRowType | null; totals : HomeType['totals'] }>();

const { open } = useStartExam();

const years = computed<string>(() => (props.totals.firstYear ? `${props.totals.firstYear} ~ ${props.totals.lastYear}` : ''));

const resumeMeta = computed<string>(() => {
    const row = props.resume;
    if (!row) return '';

    const remain = row.timeLimitSec ? ` · 남은 시간 ${formatDuration(Math.max(0, row.timeLimitSec - row.elapsedSec))}` : ' · 연습 모드';

    return `${row.answered} / ${row.total}문항${remain}`;
});

const services = [
    { icon : 'books', en : 'PAST EXAM', title : '필기 기출', to : '/written' },
    { icon : 'laptop', en : 'PRACTICAL', title : '실기 연습', to : '/practical', desc : '단답형 · 코드 결과 · SQL 문제에 답을 입력해 채점합니다.' },
    { icon : 'stopwatch', en : 'MOCK TEST', title : '2027 모의고사', to : '/mock', desc : '바뀐 출제기준 4과목 80문항 · 2시간으로 풉니다.' },
    { icon : 'note', en : 'WRONG NOTE', title : '오답노트', to : '/wrong', desc : '틀린 문제를 모아 다시 풀고 메모를 남깁니다.' },
];

const serviceDesc = (item : typeof services[number]) : string =>
    item.desc ?? `${years.value}년 ${props.totals.pastSets}회차 ${props.totals.pastQuestions.toLocaleString()}문항을 실제 시험처럼 풉니다.`;
</script>

<template>
    <section class="testing-user-main-hero-wrap">
        <svg class="testing-user-main-hero-wave" viewBox="0 0 1920 760" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 250 C 420 170, 760 330, 1180 250 S 1700 140, 1920 210" fill="none" stroke="#fff" stroke-width="2" opacity=".9" />
            <path d="M0 300 C 480 220, 820 380, 1240 300 S 1760 190, 1920 260" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7" />
        </svg>

        <div class="testing-user-main-hero-box">
            <div class="testing-user-main-hero-text-box">
                <p class="testing-user-common-eyebrow-text">Information Processing Engineer</p>
                <h1 class="testing-user-main-hero-title">정보처리기사 필기 · 실기, <br><em>기출</em>로 한 번에 준비하세요</h1>
                <p class="testing-user-main-hero-desc">
                    {{ years }}년 필기 기출 {{ totals.pastQuestions.toLocaleString() }}문항과 실기 연습문제를 풀고 <br>채점 결과 · 점수 추이 · 오답노트를 계정별로 기록합니다.
                </p>
                <div class="testing-user-main-hero-button-box">
                    <NuxtLink to="/written" class="testing-user-common-pill-button testing-user-common-pill-button-main">
                        기출 풀기 시작
                        <UserCommonIcon name="right" :size="18" :stroke="2.4" />
                    </NuxtLink>
                    <NuxtLink to="/wrong" class="testing-user-common-pill-button testing-user-common-pill-button-white">
                        오답노트 보기
                        <UserCommonIcon name="right" :size="18" :stroke="2.4" />
                    </NuxtLink>
                </div>
                <p class="testing-user-main-hero-info-box">
                    <span class="testing-user-main-hero-new-chip">NEW</span>
                    <span>2027년부터 필기는 <b>4과목 80문항 · 2시간</b>으로 바뀝니다</span>
                </p>
            </div>

            <div class="testing-user-main-hero-picture-box">
                <div class="testing-user-main-hero-frame-box">
                    <img :src="hero" alt="" class="testing-user-main-hero-frame-image">
                    <span class="testing-user-main-hero-frame-chip">
                        <UserCommonIcon name="book" :size="18" />
                        {{ years }} 필기 기출 {{ totals.pastSets }}회차
                    </span>
                </div>
                <span class="testing-user-main-hero-notch-box">
                    <NuxtLink to="/written" class="testing-user-main-hero-go-link" aria-label="필기 기출 회차 보기">
                        <UserCommonIcon name="up" :size="34" :stroke="2.4" />
                    </NuxtLink>
                </span>

                <NuxtLink v-if="resume" :to="`/solve/${resume.id}`" class="testing-user-main-hero-resume-box">
                    <img :src="icon3d('stopwatch')" alt="" class="testing-user-main-hero-resume-icon">
                    <span class="testing-user-main-hero-resume-text-box">
                        <span class="testing-user-main-hero-resume-label">이어서 풀기</span>
                        <span class="testing-user-main-hero-resume-title">{{ resume.title }}</span>
                        <span class="testing-user-main-hero-resume-meta">{{ resumeMeta }}</span>
                        <span class="testing-user-common-progress-bar"><i :style="{ width : `${Math.round(resume.answered / Math.max(1, resume.total) * 100)}%` }" /></span>
                    </span>
                </NuxtLink>
                <button v-else type="button" class="testing-user-main-hero-resume-box" @click="open(mockTarget())">
                    <img :src="icon3d('stopwatch')" alt="" class="testing-user-main-hero-resume-icon">
                    <span class="testing-user-main-hero-resume-text-box">
                        <span class="testing-user-main-hero-resume-label">추천</span>
                        <span class="testing-user-main-hero-resume-title">2027 기준 모의고사</span>
                        <span class="testing-user-main-hero-resume-meta">4과목 80문항 · 2시간 · 기출에서 무작위로 고릅니다</span>
                    </span>
                </button>
            </div>
        </div>

        <div class="testing-user-main-service-box">
            <a-row :gutter="[ { xs : 12, md : 24 }, { xs : 12, md : 24 } ]">
                <a-col v-for="item in services" :key="item.to" :xs="12" :xl="6">
                    <NuxtLink :to="item.to" class="testing-user-main-service-link">
                        <span class="testing-user-main-service-top-box">
                            <img :src="icon3d(item.icon)" alt="" class="testing-user-main-service-icon-image">
                            <span class="testing-user-main-service-en-text">{{ item.en }}</span>
                        </span>
                        <span class="testing-user-main-service-title">{{ item.title }}</span>
                        <span class="testing-user-main-service-desc">{{ serviceDesc(item) }}</span>
                        <span class="testing-user-main-service-arrow-box">
                            <UserCommonIcon name="up" :size="20" :stroke="2.2" />
                        </span>
                    </NuxtLink>
                </a-col>
            </a-row>
        </div>
    </section>
</template>
