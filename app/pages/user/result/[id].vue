<script setup lang="ts">
import { message } from 'ant-design-vue';
import { MODE_LABEL, PASS_AVERAGE, PASS_SUBJECT_MIN, SITE_NAME } from '~/constants/exam';
import type { AttemptQuestionType, AttemptType, SubjectScoreType } from '~/types/exam';

/**
 * 채점 결과 화면
 * @description
 *  - 주소 /result/응시번호. 레이아웃은 solve. 머리 대메뉴는 응시 종류에 맞춰 파랗게 한다. 아직 푸는 중인 응시면 문제 풀이 화면으로 옮긴다
 *  - 맨 위 서브페이지 제목 영역 — 메달 3D 아이콘 · 시험 이름 · 「채점 결과 · 실전 모드 · 날짜」 · 안내
 *  - 결과 요약 카드(남색) — 점수(크게) · 합격 / 불합격 표(회차 전체 · 모의고사처럼 한 회분을 다 푼 응시만) · 합격 기준 · 불합격 사유(과락 과목 · 평균 미달) ·
 *    맞힌 수 / 전체 · 틀린 수 · 안 푼 수 · 걸린 시간
 *  - 과목별 점수 카드 — 과목마다 막대와 점수. 필기는 40점 과락선을 긋고 40점 미만은 붉게 칠한다
 *  - 다음 할 일 단추 — 「틀린 문제만 다시 풀기」(틀리거나 안 푼 문항이 있을 때, 연습 모드 먼저) · 「전체 다시 풀기」 · 「오답노트 보기」 · 「나의 기록」. 다시 풀기는 풀기 방법 선택 창을 연다
 *  - 문항 목록 — 거르기(틀린 문제 · 안 푼 문제 · 전체, 개수)와 한 문항씩 행 박스(item.vue). 누르면 펼쳐 정답 · 해설 · 메모를 본다. 한 쪽 20개(a-pagination)
 *  - 실기 문항은 펼쳐서 맞음 · 틀림을 고칠 수 있다. 고치면 서버가 다시 채점한 점수 · 과목별 점수 · 합격 여부로 바꾸고 「저장되었습니다.」 를 띄운다
 * @author ky
 */

definePageMeta({ layout : 'solve' });

const route = useRoute();
const id = String(route.params.id);
const headerActive = useState<string | undefined>('header-active', () => undefined);
const { open } = useStartExam();

const PAGE = 20;

const attempt = ref<AttemptType | null>(null);
const loadFailed = ref<boolean>(false);
const filter = ref<'wrong' | 'none' | 'all'>('wrong');
const page = ref<number>(1);
const openId = ref<string | null>(null);
const marking = ref<boolean>(false);

useHead({ title : computed(() => (attempt.value ? `${attempt.value.title} 채점 결과 — ${SITE_NAME}` : SITE_NAME)) });

const questions = computed<AttemptQuestionType[]>(() => attempt.value?.questions ?? []);
const filled = (question : AttemptQuestionType) : boolean => isFilled(question.qtype, attempt.value?.answers[question.id]);
const wrongList = computed<AttemptQuestionType[]>(() => questions.value.filter(one => !one.correct && filled(one)));
const noneList = computed<AttemptQuestionType[]>(() => questions.value.filter(one => !filled(one)));
const numbered = computed<boolean>(() => attempt.value?.kind === 'written' && (attempt.value?.subjects.length ?? 0) > 1);

const shown = computed<AttemptQuestionType[]>(() => (filter.value === 'wrong' ? wrongList.value : filter.value === 'none' ? noneList.value : questions.value));
const paged = computed<AttemptQuestionType[]>(() => shown.value.slice((page.value - 1) * PAGE, page.value * PAGE));

const filterOptions = computed(() => [
    { value : 'wrong', label : `틀린 문제 ${wrongList.value.length}` },
    { value : 'none', label : `안 푼 문제 ${noneList.value.length}` },
    { value : 'all', label : `전체 ${questions.value.length}` },
]);

const passRule = computed<string>(() => (attempt.value?.kind === 'written'
    ? `과목마다 ${PASS_SUBJECT_MIN}점 이상, 평균 ${PASS_AVERAGE}점 이상`
    : `100점 만점에 ${PASS_AVERAGE}점 이상`));

const failReasons = computed<string[]>(() => {
    const value = attempt.value;

    if (!value || !value.fullExam || value.passed) return [];

    const reasons : string[] = [];

    if (value.kind === 'written') {
        const low = (value.subjectScores ?? []).filter(one => one.score < PASS_SUBJECT_MIN);

        if (low.length) reasons.push(`과락 ${low.map(one => `${one.subject} ${formatScore(one.score)}점`).join(', ')}`);
    }

    if ((value.score ?? 0) < PASS_AVERAGE) reasons.push(`평균 ${formatScore(value.score)}점 (${PASS_AVERAGE}점 미만)`);

    return reasons;
});

const subjectScores = computed<SubjectScoreType[]>(() => attempt.value?.subjectScores ?? []);

const summary = computed(() => [
    { label : '맞힌 문제', value : `${attempt.value?.correctCount ?? 0} / ${attempt.value?.totalCount ?? questions.value.length}` },
    { label : '틀린 문제', value : String(wrongList.value.length) },
    { label : '안 푼 문제', value : String(noneList.value.length) },
    { label : '걸린 시간', value : formatDuration(attempt.value?.elapsedSec ?? 0) },
]);

const retryMinutes = (count : number) : number | null => {
    const value = attempt.value;

    if (!value || !value.timeLimitSec || !value.totalCount) return null;

    return Math.ceil(value.timeLimitSec / 60 * count / value.totalCount);
};

const onRetryWrong = () => {
    const value = attempt.value!;
    const count = wrongList.value.length + noneList.value.length;

    open(retryTarget(value.id, value.title, count, true, value.kind, null));
};

const onRetryAll = () => {
    const value = attempt.value!;

    open(retryTarget(value.id, value.title, questions.value.length, false, value.kind, retryMinutes(questions.value.length)));
};

const onMark = async (question : AttemptQuestionType, correct : boolean) => {
    if (!attempt.value || marking.value) return;

    marking.value = true;

    try {
        const res = await useApi().post<{ score : number; correctCount : number; passed : boolean | null; subjectScores : SubjectScoreType[] }>(
            `/attempt/mark/${id}`,
            { questionId : question.id, correct },
        );
        question.correct = correct;
        attempt.value.selfMarks = { ...attempt.value.selfMarks, [question.id] : correct };
        attempt.value.score = res.score;
        attempt.value.correctCount = res.correctCount;
        attempt.value.passed = res.passed;
        attempt.value.subjectScores = res.subjectScores;
        message.success('저장되었습니다.');
    } catch {
        return;
    } finally {
        marking.value = false;
    }
};

watch(filter, () => {
    page.value = 1;
    openId.value = null;
});

onMounted(async () => {
    try {
        attempt.value = (await useApi().get<{ attempt : AttemptType }>(`/attempt/${id}`)).attempt;
    } catch {
        loadFailed.value = true;

        return;
    }

    const value = attempt.value;

    if (value.status !== 'done') {
        await navigateTo(`/solve/${id}`, { replace : true });

        return;
    }

    headerActive.value = value.source === 'wrong' ? 'wrong' : value.source === 'mock2027' ? 'mock' : value.kind === 'practical' ? 'practical' : 'written';
    if (!wrongList.value.length) filter.value = noneList.value.length ? 'none' : 'all';
});

onBeforeUnmount(() => {
    headerActive.value = undefined;
});
</script>

<template>
    <div class="testing-user-result-wrap">
        <div v-if="loadFailed" class="testing-user-solve-empty-box">
            <a-result status="warning" title="채점 결과를 불러오지 못했습니다." sub-title="삭제된 응시이거나 연결이 끊겼습니다.">
                <template #extra>
                    <NuxtLink to="/record" class="testing-user-common-pill-button testing-user-common-pill-button-main">나의 기록으로</NuxtLink>
                </template>
            </a-result>
        </div>

        <div v-else-if="!attempt || attempt.status !== 'done'" class="testing-user-common-loading-box"><a-spin size="large" /></div>

        <template v-else>
            <UserCommonSubtop
                :title="attempt.title"
                :sub="`채점 결과 · ${MODE_LABEL[attempt.mode]} · ${formatDate(attempt.finishedAt)}`"
                desc="틀린 문제는 오답노트에 담겼습니다. 문제를 눌러 정답과 해설을 확인하고 메모를 남겨 두세요."
                :icon="icon3d('medal')"
            />

            <section class="testing-user-result-body-wrap">
                <div class="testing-user-result-body-box">
                    <a-row :gutter="[ 24, 24 ]">
                        <a-col :xs="24" :xl="10">
                            <div class="testing-user-result-score-box" :class="{ 'testing-user-result-score-box-fail' : attempt.fullExam && attempt.passed === false }">
                                <div class="testing-user-result-score-head-box">
                                    <p class="testing-user-common-eyebrow-text testing-user-result-score-eyebrow">My Score</p>
                                    <span v-if="attempt.fullExam && attempt.passed !== null" class="testing-user-result-score-badge" :class="{ 'testing-user-result-score-badge-fail' : !attempt.passed }">
                                        {{ attempt.passed ? '합격' : '불합격' }}
                                    </span>
                                </div>
                                <strong class="testing-user-result-score-value">{{ formatScore(attempt.score) }}<small>점</small></strong>
                                <p class="testing-user-result-score-rule">합격 기준 · {{ passRule }}</p>
                                <ul v-if="failReasons.length" class="testing-user-result-score-reason-list">
                                    <li v-for="reason in failReasons" :key="reason">{{ reason }}</li>
                                </ul>
                                <p v-else-if="!attempt.fullExam" class="testing-user-result-score-note">한 회분 전체가 아닌 문제 모음이라 합격 여부는 따로 매기지 않습니다.</p>
                                <div class="testing-user-result-score-summary-box">
                                    <span v-for="one in summary" :key="one.label" class="testing-user-result-score-summary-item">
                                        <small>{{ one.label }}</small>
                                        <b>{{ one.value }}</b>
                                    </span>
                                </div>
                            </div>
                        </a-col>

                        <a-col :xs="24" :xl="14">
                            <div class="testing-user-common-card-box testing-user-result-subject-box">
                                <div class="testing-user-common-card-head-box">
                                    <h3 class="testing-user-common-card-title">과목별 점수</h3>
                                    <span v-if="attempt.kind === 'written'" class="testing-user-common-card-sub">과락선 {{ PASS_SUBJECT_MIN }}점</span>
                                </div>
                                <ul class="testing-user-common-rate-list">
                                    <li
                                        v-for="(one, subjectIndex) in subjectScores"
                                        :key="one.subject"
                                        class="testing-user-common-rate-item"
                                        :class="{ 'testing-user-common-rate-item-low' : attempt.kind === 'written' && one.score < PASS_SUBJECT_MIN }"
                                    >
                                        <span class="testing-user-common-rate-head-box">
                                            <span class="testing-user-common-rate-name">{{ numbered ? `${subjectIndex + 1}과목 ` : '' }}{{ one.subject }}</span>
                                            <b class="testing-user-common-rate-value">{{ formatScore(one.score) }}점</b>
                                        </span>
                                        <span class="testing-user-common-rate-bar">
                                            <i class="testing-user-common-rate-fill" :style="{ width : `${one.score}%` }" />
                                            <i v-if="attempt.kind === 'written'" class="testing-user-common-rate-line" />
                                        </span>
                                        <small class="testing-user-common-rate-count">{{ one.correct }} / {{ one.total }}문항</small>
                                    </li>
                                </ul>
                                <div class="testing-user-result-action-box">
                                    <button v-if="wrongList.length + noneList.length" type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" @click="onRetryWrong">
                                        <UserCommonIcon name="retry" :size="18" :stroke="2.2" />
                                        틀린 문제만 다시 풀기 {{ wrongList.length + noneList.length }}
                                    </button>
                                    <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" @click="onRetryAll">전체 다시 풀기</button>
                                    <NuxtLink to="/wrong" class="testing-user-common-pill-button testing-user-common-pill-button-white">오답노트 보기</NuxtLink>
                                    <NuxtLink to="/record" class="testing-user-common-pill-button testing-user-common-pill-button-white">나의 기록</NuxtLink>
                                </div>
                            </div>
                        </a-col>
                    </a-row>

                    <div class="testing-user-common-section-head-box testing-user-result-list-head">
                        <div class="testing-user-common-section-text-box">
                            <p class="testing-user-common-eyebrow-text">Answer Sheet</p>
                            <h2 class="testing-user-common-section-title testing-user-exam-list-title">문항별 채점</h2>
                        </div>
                        <a-segmented v-model:value="filter" :options="filterOptions" size="large" />
                    </div>

                    <template v-if="shown.length">
                        <div class="testing-user-result-list-box">
                            <UserResultItem
                                v-for="question in paged"
                                :key="question.id"
                                :question="question"
                                :mine="attempt.answers[question.id]"
                                :open="openId === question.id"
                                :marking="marking"
                                :numbered="numbered"
                                @toggle="openId = openId === question.id ? null : question.id"
                                @mark="value => onMark(question, value)"
                            />
                        </div>
                        <div class="testing-user-wrong-page-box">
                            <a-pagination v-model:current="page" :total="shown.length" :page-size="PAGE" :show-size-changer="false" hide-on-single-page />
                        </div>
                    </template>
                    <a-empty v-else :description="filter === 'wrong' ? '틀린 문제가 없습니다.' : '안 푼 문제가 없습니다.'" class="testing-user-common-empty-box" />
                </div>
            </section>
        </template>
    </div>
</template>
