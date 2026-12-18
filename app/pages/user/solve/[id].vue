<script setup lang="ts">
import { Modal, message } from 'ant-design-vue';
import { MODE_LABEL, SITE_NAME } from '~/constants/exam';
import type { AttemptQuestionType, AttemptType } from '~/types/exam';

/**
 * 문제 풀이 화면
 * @description
 *  - 주소 /solve/응시번호. 레이아웃은 solve(머리 · 본문 · 한 줄 바닥). 머리 대메뉴는 응시 종류에 맞춰 파랗게 한다(모의고사 · 실기 연습 · 오답노트 · 필기 기출)
 *  - 이미 채점한 응시면 채점 결과 화면(/result/번호)으로 바로 옮긴다
 *  - 맨 위 서브페이지 제목 영역 — 답안지 3D 아이콘 · 시험 이름 · 「실전 모드 · 100문항 · 2시간 30분」 · 안내, 아래 경계에 과목 단계 막대(steps.vue, 과목이 둘 이상일 때)
 *  - 왼쪽 문제 카드 — 번호 동그라미 · 「N과목 과목명」 · 「표시해 두기」(답안표에 옅은 파랑) · 「글자 크기」(세 단계를 돌아가며)
 *    · 원래 어느 시험지 몇 번인지(회차 그대로 풀 때는 숨김) · 문제 · 보기 단추(1 ~ 4) 또는 실기 답 입력란 · 이전 문제 / 몇 번째 / 다음 문제(마지막 문항은 제출 단추)
 *  - 문제 카드 아래 저장 상태 줄 — 「HH:MM 에 답안이 저장되었습니다.」, 표시해 둔 문항이 있으면 개수를 함께 알린다. 저장하지 못하면 붉게 알린다
 *  - 실전 모드 — 정답을 보이지 않는다. 남은 시간이 0 이 되면 「시험 시간이 끝나 답안을 제출했습니다.」 를 띄우고 저절로 제출한다
 *  - 연습 모드 — 보기를 고르면 바로 정답(남색) · 내 오답(붉음)을 칠하고 그 문항을 잠근 뒤 해설 · 내 메모(오답노트에 담긴 문항)를 펼친다(questionview.vue)
 *    실기는 답을 적고 「정답 확인」 을 누르면 인정 답안과 견준 결과를 보이고, 표기가 달라 틀렸다면 「맞음으로 처리」 · 「틀림으로 처리」 로 고칠 수 있다
 *  - 오른쪽(991px 이하는 문제 아래, 휴대폰은 숨김) — 시간 카드(실전 : 남은 시간 · 남은 비율 막대 · 푼 시간, 연습 : 푼 시간 · 맞힘 / 틀림) · 답안표(omr.vue) · 「답안 제출하기」(연습은 「채점하고 끝내기」) · 「저장하고 나가기」
 *  - 휴대폰 — 화면 아래에 붙은 막대(남은 시간 또는 푼 시간 · 「답안표 N」 · 「다음」/「제출」). 「답안표」 는 아래에서 올라오는 서랍(a-drawer)으로 답안표와 제출 단추를 보인다
 *  - 저장 — 답 · 표시 · 맞음/틀림 고침이 바뀌면 0.8초 뒤에, 그 밖에는 15초마다 흐른 시간과 보던 번호를 함께 저장한다. 다른 화면으로 옮길 때도 저장하고,
 *    탭을 닫거나 숨길 때는 sendBeacon 으로 보낸다. 되풀이 저장은 실패해도 안내 창을 띄우지 않고 저장 상태 줄로만 알린다
 *  - 제출 — 「답안을 제출하시겠습니까?」(풀지 않은 문항 수를 함께 알림)를 물은 뒤 마지막 답과 함께 보내고 채점 결과 화면으로 간다
 *  - 글쇠 — 1 ~ 9 로 보기 고르기, 왼쪽 · 오른쪽 화살표로 이전 · 다음 문항(입력란에 글을 적는 중에는 쓰지 않는다)
 * @author ky
 */

definePageMeta({ layout : 'solve' });

const route = useRoute();
const id = String(route.params.id);
const headerActive = useState<string | undefined>('header-active', () => undefined);

const attempt = ref<AttemptType | null>(null);
const questionRef = ref<HTMLElement | null>(null);
const answers = ref<Record<string, number | string>>({});
const flags = ref<string[]>([]);
const selfMarks = ref<Record<string, boolean>>({});
const checked = ref<string[]>([]);
const index = ref<number>(0);
const elapsed = ref<number>(0);
const fontLevel = ref<number>(0);
const savedAt = ref<string>('');
const saveFailed = ref<boolean>(false);
const submitting = ref<boolean>(false);
const finished = ref<boolean>(false);
const omrOpen = ref<boolean>(false);
const loadFailed = ref<boolean>(false);

useHead({ title : computed(() => (attempt.value ? `${attempt.value.title} — ${SITE_NAME}` : SITE_NAME)) });

let tick : ReturnType<typeof setInterval> | null = null;
let saveTimer : ReturnType<typeof setTimeout> | null = null;
let lastSync = 0;
let ready = false;

const questions = computed<AttemptQuestionType[]>(() => attempt.value?.questions ?? []);
const current = computed<AttemptQuestionType | undefined>(() => questions.value[index.value]);
const isPractice = computed<boolean>(() => attempt.value?.mode === 'practice');
const limit = computed<number>(() => attempt.value?.timeLimitSec ?? 0);
const remain = computed<number>(() => Math.max(0, limit.value - elapsed.value));
const numbered = computed<boolean>(() => attempt.value?.kind === 'written');
const filledCount = computed<number>(() => questions.value.filter(one => isFilled(one.qtype, answers.value[one.id])).length);
const isLast = computed<boolean>(() => index.value >= questions.value.length - 1);
const submitLabel = computed<string>(() => (isPractice.value ? '채점하고 끝내기' : '답안 제출하기'));

const markOf = (question : AttemptQuestionType) : boolean | null => {
    if (!isFilled(question.qtype, answers.value[question.id])) return null;
    if (question.qtype === 'choice') return (question.answer ?? []).includes(answers.value[question.id] as number);
    if (!checked.value.includes(question.id)) return null;

    const self = selfMarks.value[question.id];

    return typeof self === 'boolean' ? self : isShortRight(answers.value[question.id], question.answerText ?? []);
};

const marks = computed<Record<string, boolean | null> | null>(() => {
    if (!isPractice.value) return null;

    return Object.fromEntries(questions.value.map(one => [ one.id, markOf(one) ]));
});

const practiceCount = computed(() => {
    const values = Object.values(marks.value ?? {});

    return { good : values.filter(one => one === true).length, bad : values.filter(one => one === false).length };
});

const locked = computed<boolean>(() => {
    const question = current.value;

    if (!question || !isPractice.value) return false;

    return question.qtype === 'choice' ? isFilled('choice', answers.value[question.id]) : checked.value.includes(question.id);
});

const shortValue = computed<string>({
    get : () => {
        const value = current.value ? answers.value[current.value.id] : undefined;

        return typeof value === 'string' ? value : '';
    },
    set : value => {
        if (!current.value) return;
        if (value.trim()) answers.value[current.value.id] = value;
        else delete answers.value[current.value.id];
    },
});

const autoRight = computed<boolean>(() => (current.value ? isShortRight(answers.value[current.value.id], current.value.answerText ?? []) : false));

const sizeClass = computed<string>(() => `testing-user-solve-question-size-${fontLevel.value}`);

const savedText = computed<string>(() => {
    if (saveFailed.value) return '답안을 저장하지 못했습니다. 연결을 확인해 주세요. 잠시 뒤 다시 저장합니다.';
    if (!savedAt.value) return '답을 고르면 바로 저장됩니다.';

    const flagged = flags.value.length ? ` 표시해 둔 문제 ${flags.value.length}개는 제출 전에 다시 확인하세요.` : '';

    return `${savedAt.value} 에 답안이 저장되었습니다.${flagged}`;
});

const payload = () => ({
    answers : answers.value,
    flags : flags.value,
    selfMarks : selfMarks.value,
    elapsedSec : elapsed.value,
    currentNo : index.value + 1,
});

const nowText = () => {
    const now = new Date();

    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

const save = async () => {
    if (!attempt.value || finished.value || submitting.value) return;

    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    lastSync = Date.now();

    try {
        await useApi().post(`/attempt/save/${id}`, payload(), true);
        savedAt.value = nowText();
        saveFailed.value = false;
    } catch {
        saveFailed.value = true;
    }
};

const beacon = () => {
    if (!attempt.value || finished.value || submitting.value) return;

    navigator.sendBeacon(`/api/v1/attempt/save/${id}`, new Blob([ JSON.stringify(payload()) ], { type : 'application/json' }));
};

const submit = async (auto = false) => {
    if (submitting.value || finished.value) return;

    submitting.value = true;
    if (saveTimer) clearTimeout(saveTimer);

    try {
        await useApi().post(`/attempt/submit/${id}`, payload());
        finished.value = true;
        if (auto) message.info('시험 시간이 끝나 답안을 제출했습니다.');
        await navigateTo(`/result/${id}`, { replace : true });
    } catch {
        return;
    } finally {
        submitting.value = false;
    }
};

const confirmSubmit = () => {
    const left = questions.value.length - filledCount.value;

    omrOpen.value = false;

    Modal.confirm({
        title : isPractice.value ? '채점하고 끝내시겠습니까?' : '답안을 제출하시겠습니까?',
        content : `${left ? `풀지 않은 문제가 ${left}개 있습니다. 풀지 않은 문제는 틀린 것으로 채점합니다. ` : ''}제출하면 바로 채점하고 답을 고칠 수 없습니다.`,
        okText : '제출',
        cancelText : '취소',
        onOk : () => submit(),
    });
};

const saveAndLeave = async () => {
    await save();
    await navigateTo(headerActive.value ? `/${headerActive.value}` : '/');
};

const go = (to : number) => {
    if (to < 0 || to >= questions.value.length) return;

    index.value = to;
    omrOpen.value = false;

    nextTick(() => {
        const top = questionRef.value?.getBoundingClientRect().top ?? 0;

        if (top < 0) window.scrollTo({ top : window.scrollY + top - 20, behavior : 'smooth' });
    });
};

const pick = (no : number) => {
    const question = current.value;

    if (!question || question.qtype !== 'choice' || locked.value || no > question.choices.length) return;

    answers.value[question.id] = no;
};

const toggleFlag = () => {
    if (!current.value) return;

    const key = current.value.id;
    flags.value = flags.value.includes(key) ? flags.value.filter(one => one !== key) : [ ...flags.value, key ];
};

const checkShort = () => {
    if (!current.value || !shortValue.value.trim()) return message.warning('답을 입력해 주세요.');

    checked.value = [ ...checked.value, current.value.id ];
};

const setSelf = (value : boolean) => {
    if (!current.value) return;

    selfMarks.value = { ...selfMarks.value, [current.value.id] : value };
};

const onKey = (event : KeyboardEvent) => {
    const target = event.target as HTMLElement | null;

    if (!attempt.value || event.altKey || event.ctrlKey || event.metaKey) return;
    if (target && (target.closest('input, textarea, select, [contenteditable="true"]') || target.closest('.ant-modal-wrap'))) return;
    if (document.querySelector('.ant-modal-wrap:not([style*="display: none"])')) return;

    if (/^[1-9]$/.test(event.key)) pick(Number(event.key));
    else if (event.key === 'ArrowLeft') go(index.value - 1);
    else if (event.key === 'ArrowRight') go(index.value + 1);
};

const onVisibility = () => {
    if (document.visibilityState === 'hidden') beacon();
};

watch([ answers, flags, selfMarks ], () => {
    if (!ready || finished.value) return;

    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 800);
}, { deep : true });

watch(remain, value => {
    if (ready && limit.value && value <= 0 && !isPractice.value) submit(true);
});

onBeforeRouteLeave(async () => {
    if (!finished.value) await save();
});

onMounted(async () => {
    try {
        attempt.value = (await useApi().get<{ attempt : AttemptType }>(`/attempt/${id}`)).attempt;
    } catch {
        loadFailed.value = true;

        return;
    }

    const value = attempt.value;

    if (value.status === 'done') {
        finished.value = true;
        await navigateTo(`/result/${id}`, { replace : true });

        return;
    }

    headerActive.value = value.source === 'wrong' ? 'wrong' : value.source === 'mock2027' ? 'mock' : value.kind === 'practical' ? 'practical' : 'written';

    answers.value = { ...value.answers };
    flags.value = [ ...value.flags ];
    selfMarks.value = { ...value.selfMarks };
    checked.value = value.mode === 'practice' ? value.questions.filter(one => one.qtype === 'short' && isFilled('short', value.answers[one.id])).map(one => one.id) : [];
    elapsed.value = value.elapsedSec;
    index.value = Math.min(Math.max(0, value.currentNo - 1), Math.max(0, value.questions.length - 1));
    fontLevel.value = Number(localStorage.getItem('testing-solve-font') ?? 0) % 3;
    lastSync = Date.now();

    await nextTick();
    ready = true;

    tick = setInterval(() => {
        if (finished.value || submitting.value) return;

        elapsed.value += 1;
        if (Date.now() - lastSync >= 15000) save();
    }, 1000);

    if (limit.value && !isPractice.value && remain.value <= 0) submit(true);

    window.addEventListener('keydown', onKey);
    window.addEventListener('pagehide', beacon);
    document.addEventListener('visibilitychange', onVisibility);
});

watch(fontLevel, value => {
    if (import.meta.client) localStorage.setItem('testing-solve-font', String(value));
});

onBeforeUnmount(() => {
    if (tick) clearInterval(tick);
    if (saveTimer) clearTimeout(saveTimer);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('pagehide', beacon);
    document.removeEventListener('visibilitychange', onVisibility);
    headerActive.value = undefined;
});
</script>

<template>
    <div class="testing-user-solve-wrap">
        <div v-if="loadFailed" class="testing-user-solve-empty-box">
            <a-result status="warning" title="시험을 불러오지 못했습니다." sub-title="삭제된 응시이거나 연결이 끊겼습니다.">
                <template #extra>
                    <NuxtLink to="/" class="testing-user-common-pill-button testing-user-common-pill-button-main">첫 화면으로</NuxtLink>
                </template>
            </a-result>
        </div>

        <div v-else-if="!attempt || attempt.status === 'done'" class="testing-user-common-loading-box"><a-spin size="large" /></div>

        <template v-else>
            <UserCommonSubtop
                :title="attempt.title"
                :sub="`${MODE_LABEL[attempt.mode]} · ${questions.length}문항 · ${limit ? formatMinutes(Math.round(limit / 60)) : '시간 제한 없음'}`"
                :desc="isPractice
                    ? '보기를 고르면 바로 정답과 해설이 나옵니다. 끝까지 풀고 「채점하고 끝내기」 를 누르면 기록에 남습니다.'
                    : '답을 고르면 바로 저장됩니다. 제출하면 과목별 점수와 합격 여부를 바로 확인할 수 있습니다.'"
                :icon="icon3d('clipboard')"
            >
                <template v-if="attempt.subjects.length > 1 && attempt.subjects.length <= 6" #bottom>
                    <UserSolveSteps
                        :subjects="attempt.subjects"
                        :questions="questions"
                        :answers="answers"
                        :current="current?.subject ?? ''"
                        :numbered="numbered"
                        @go="go"
                    />
                </template>
            </UserCommonSubtop>

            <section class="testing-user-solve-body-wrap" :class="{ 'testing-user-solve-body-wrap-stepped' : attempt.subjects.length > 1 && attempt.subjects.length <= 6 }">
                <div class="testing-user-solve-body-box">
                    <a-empty v-if="!current" description="이 시험에 남아 있는 문제가 없습니다." class="testing-user-common-empty-box" />

                    <a-row v-else :gutter="[ 30, 30 ]" class="testing-user-solve-row">
                        <a-col :xs="24" :lg="15" :xl="16" :xxl="17">
                            <div ref="questionRef" class="testing-user-solve-question-box" :class="sizeClass">
                                <div class="testing-user-solve-question-top-box">
                                    <span class="testing-user-solve-question-no">{{ current.no }}</span>
                                    <span class="testing-user-solve-question-subject">
                                        <b v-if="numbered && attempt.subjects.length > 1">{{ current.subjectNo }}과목</b>{{ current.subject }}
                                    </span>
                                    <div class="testing-user-solve-question-tool-box">
                                        <button
                                            type="button"
                                            class="testing-user-solve-question-tool-button"
                                            :class="{ 'testing-user-solve-question-tool-button-active' : flags.includes(current.id) }"
                                            :aria-pressed="flags.includes(current.id)"
                                            @click="toggleFlag"
                                        >
                                            <UserCommonIcon name="flag" :size="17" />
                                            <span class="testing-user-solve-question-tool-text">{{ flags.includes(current.id) ? '표시함' : '표시해 두기' }}</span>
                                        </button>
                                        <button type="button" class="testing-user-solve-question-tool-button" :aria-label="`글자 크기 ${fontLevel + 1}단계`" @click="fontLevel = (fontLevel + 1) % 3">
                                            <UserCommonIcon name="text" :size="17" />
                                            <span class="testing-user-solve-question-tool-text">글자 크기</span>
                                        </button>
                                    </div>
                                </div>

                                <p v-if="attempt.source !== 'set'" class="testing-user-solve-question-origin">{{ current.origin }}</p>
                                <div class="testing-user-solve-question-body" v-html="current.body" />

                                <div v-if="current.qtype === 'choice'" class="testing-user-solve-choice-box" role="radiogroup" :aria-label="`${current.no}번 보기`">
                                    <button
                                        v-for="(choice, choiceIndex) in current.choices"
                                        :key="choiceIndex"
                                        type="button"
                                        role="radio"
                                        :aria-checked="answers[current.id] === choiceIndex + 1"
                                        class="testing-user-solve-choice-button"
                                        :class="{
                                            'testing-user-solve-choice-button-active' : answers[current.id] === choiceIndex + 1,
                                            'testing-user-solve-choice-button-good' : locked && (current.answer ?? []).includes(choiceIndex + 1),
                                            'testing-user-solve-choice-button-bad' : locked && answers[current.id] === choiceIndex + 1 && !(current.answer ?? []).includes(choiceIndex + 1),
                                            'testing-user-solve-choice-button-locked' : locked,
                                        }"
                                        @click="pick(choiceIndex + 1)"
                                    >
                                        <i class="testing-user-solve-choice-no">{{ choiceIndex + 1 }}</i>
                                        <span class="testing-user-solve-choice-text" v-html="choice" />
                                        <em v-if="locked && (current.answer ?? []).includes(choiceIndex + 1)" class="testing-user-solve-choice-tag">정답</em>
                                    </button>
                                </div>

                                <div v-else class="testing-user-solve-short-box">
                                    <a-textarea
                                        v-model:value="shortValue"
                                        :auto-size="{ minRows : 3, maxRows : 10 }"
                                        :maxlength="2000"
                                        :disabled="locked"
                                        :aria-label="`${current.no}번 답`"
                                        placeholder="답을 입력해 주세요. 여러 줄로 적어도 됩니다."
                                        class="testing-user-solve-short-input"
                                    />
                                    <div v-if="isPractice && !locked" class="testing-user-solve-short-button-box">
                                        <button type="button" class="testing-user-common-row-button testing-user-common-row-button-main" @click="checkShort">정답 확인</button>
                                    </div>
                                </div>

                                <div v-if="locked" class="testing-user-solve-reveal-box">
                                    <div
                                        class="testing-user-solve-reveal-result"
                                        :class="markOf(current) ? 'testing-user-solve-reveal-result-good' : 'testing-user-solve-reveal-result-bad'"
                                    >
                                        <UserCommonIcon :name="markOf(current) ? 'check' : 'x'" :size="20" :stroke="2.6" />
                                        {{ markOf(current) ? '정답입니다.' : '틀렸습니다.' }}
                                    </div>
                                    <div v-if="current.qtype === 'short'" class="testing-user-solve-self-box">
                                        <p class="testing-user-solve-self-text">
                                            자동 채점은 「{{ autoRight ? '맞음' : '틀림' }}」 입니다. 표기만 달라 결과가 맞지 않으면 직접 고쳐 주세요.
                                        </p>
                                        <a-segmented
                                            :value="markOf(current) ? 'good' : 'bad'"
                                            :options="[ { value : 'good', label : '맞음으로 처리' }, { value : 'bad', label : '틀림으로 처리' } ]"
                                            @change="value => setSelf(value === 'good')"
                                        />
                                    </div>
                                    <UserCommonQuestionview
                                        :question-id="current.id"
                                        :qtype="current.qtype"
                                        :choices="current.choices"
                                        :answer="current.answer ?? []"
                                        :answer-text="current.answerText ?? []"
                                        :explanation="current.explanation ?? ''"
                                        :explanation-source="current.explanationSource"
                                        :mine="answers[current.id]"
                                        :memo="current.inNote ? current.memo : null"
                                        hide-body
                                        :hide-choices="current.qtype === 'choice'"
                                        @saved="value => (current!.memo = value)"
                                    />
                                </div>

                                <div class="testing-user-solve-question-foot-box">
                                    <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" :disabled="index === 0" @click="go(index - 1)">
                                        <UserCommonIcon name="left" :size="18" :stroke="2.4" />
                                        이전 문제
                                    </button>
                                    <span class="testing-user-solve-question-position"><b>{{ current.no }}</b>/ {{ questions.length }}</span>
                                    <button v-if="!isLast" type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" @click="go(index + 1)">
                                        다음 문제
                                        <UserCommonIcon name="right" :size="18" :stroke="2.4" />
                                    </button>
                                    <button v-else type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" :disabled="submitting" @click="confirmSubmit">
                                        {{ submitLabel }}
                                    </button>
                                </div>
                            </div>
                            <p class="testing-user-solve-saved-text" :class="{ 'testing-user-solve-saved-text-error' : saveFailed }" role="status">
                                <UserCommonIcon :name="saveFailed ? 'x' : 'check'" :size="17" :stroke="2.2" />
                                {{ savedText }}
                            </p>
                        </a-col>

                        <a-col :xs="24" :lg="9" :xl="8" :xxl="7">
                            <aside class="testing-user-solve-side-box">
                                <div class="testing-user-solve-timer-box" :class="{ 'testing-user-solve-timer-box-warn' : limit && remain <= 300 }">
                                    <div class="testing-user-solve-timer-head-box">
                                        <span class="testing-user-solve-timer-label">
                                            <UserCommonIcon name="clock" :size="18" />
                                            {{ limit ? '남은 시간' : '푼 시간' }}
                                        </span>
                                        <span>{{ limit ? `${formatMinutes(Math.round(limit / 60))} 중` : '시간 제한 없음' }}</span>
                                    </div>
                                    <strong class="testing-user-solve-timer-value" role="timer">{{ formatDuration(limit ? remain : elapsed) }}</strong>
                                    <span class="testing-user-solve-timer-bar">
                                        <i :style="{ width : `${limit ? remain / limit * 100 : filledCount / Math.max(1, questions.length) * 100}%` }" />
                                    </span>
                                    <div class="testing-user-solve-timer-sub-box">
                                        <template v-if="limit">
                                            <span>푼 시간 {{ formatDuration(elapsed) }}</span>
                                            <span>{{ filledCount }} / {{ questions.length }} 표기</span>
                                        </template>
                                        <template v-else>
                                            <span>맞힘 {{ practiceCount.good }} · 틀림 {{ practiceCount.bad }}</span>
                                            <span>{{ filledCount }} / {{ questions.length }} 풂</span>
                                        </template>
                                    </div>
                                </div>

                                <UserSolveOmr :questions="questions" :answers="answers" :flags="flags" :current="index" :marks="marks" :numbered="numbered" @go="go" />

                                <div class="testing-user-solve-submit-box">
                                    <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" :disabled="submitting" @click="confirmSubmit">{{ submitLabel }}</button>
                                    <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" @click="saveAndLeave">저장하고 나가기</button>
                                </div>
                            </aside>
                        </a-col>
                    </a-row>
                </div>
            </section>

            <div class="testing-user-solve-mobile-bar-box">
                <span class="testing-user-solve-mobile-time">
                    {{ limit ? '남은 시간' : '푼 시간' }}
                    <b>{{ formatDuration(limit ? remain : elapsed) }}</b>
                </span>
                <button type="button" class="testing-user-solve-mobile-button" @click="omrOpen = true">
                    <UserCommonIcon name="grid" :size="17" />
                    답안표 {{ filledCount }}
                </button>
                <button v-if="!isLast" type="button" class="testing-user-solve-mobile-button testing-user-solve-mobile-button-main" @click="go(index + 1)">
                    다음
                    <UserCommonIcon name="right" :size="16" :stroke="2.4" />
                </button>
                <button v-else type="button" class="testing-user-solve-mobile-button testing-user-solve-mobile-button-main" @click="confirmSubmit">제출</button>
            </div>

            <a-drawer v-model:open="omrOpen" placement="bottom" height="80%" title="답안표" class="testing-user-solve-drawer">
                <UserSolveOmr :questions="questions" :answers="answers" :flags="flags" :current="index" :marks="marks" :numbered="numbered" @go="go" />
                <div class="testing-user-solve-submit-box margin-top-20">
                    <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" :disabled="submitting" @click="confirmSubmit">{{ submitLabel }}</button>
                    <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" @click="saveAndLeave">저장하고 나가기</button>
                </div>
            </a-drawer>
        </template>
    </div>
</template>
