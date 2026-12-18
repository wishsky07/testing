<script setup lang="ts">
import { MODE_DESC, MODE_LABEL } from '~/constants/exam';
import type { ExamModeType } from '~/types/exam';

/**
 * 풀기 방법 선택 창
 * @description
 *  - 「풀기」 단추가 useStartExam().open 으로 연다(ant 창 a-modal, 폭 640)
 *  - 위에 시험 이름과 설명(문항 수 · 제한 시간 · 출제기준 등)을 보인다
 *  - 가운데 실전 모드 · 연습 모드 두 카드 가운데 하나를 고른다(처음에는 실전). 카드마다 이름 · 설명 · 시간이 있다. 고를 수 있는 모드가 하나면 그것만 보인다
 *  - 그 시험지를 풀던 응시가 있으면(doing) 「풀던 시험이 있습니다 — N / 전체 문항 풀이 중」 안내와 「이어서 풀기」 단추를 먼저 보이고,
 *    아래 단추는 「처음부터 다시 풀기」 가 된다(풀던 답은 지워진다고 알림)
 *  - 「시작하기」 를 누르면 응시를 만들고 문제 풀이 화면으로 간다
 * @author ky
 */

const { target, starting, close, start, resume } = useStartExam();

const mode = ref<ExamModeType>('real');

const modes = computed<ExamModeType[]>(() => target.value?.modes ?? [ 'real', 'practice' ]);

const timeText = (value : ExamModeType) : string => {
    if (value === 'practice' || !target.value) return '시간 제한 없음';

    const minutes = target.value.timeLimitMin ?? Math.ceil(target.value.count * 1.5);
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;

    return `제한 시간 ${hours ? `${hours}시간` : ''}${hours && rest ? ' ' : ''}${rest ? `${rest}분` : ''}`;
};

const opened = computed<boolean>({
    get : () => Boolean(target.value),
    set : value => {
        if (!value) close();
    },
});

watch(target, value => {
    if (value) mode.value = modes.value[0] ?? 'real';
});
</script>

<template>
    <a-modal v-model:open="opened" :footer="null" :width="640" centered destroy-on-close wrap-class-name="testing-user-start-modal">
        <div v-if="target" class="testing-user-start-box">
            <p class="testing-user-common-eyebrow-text testing-user-start-eyebrow">Start</p>
            <h2 class="testing-user-start-title">{{ target.title }}</h2>
            <p class="testing-user-start-desc">{{ target.desc }}</p>

            <div v-if="target.doing" class="testing-user-start-doing-box">
                <div class="testing-user-start-doing-text-box">
                    <b class="testing-user-start-doing-title">풀던 시험이 있습니다</b>
                    <span class="testing-user-start-doing-meta">{{ MODE_LABEL[target.doing.mode] }} · {{ target.doing.answered }} / {{ target.doing.total }}문항 풀이 중</span>
                </div>
                <button type="button" class="testing-user-common-row-button testing-user-common-row-button-main" @click="resume(target.doing.id)">
                    이어서 풀기
                </button>
            </div>

            <div class="testing-user-start-mode-box" role="radiogroup" aria-label="풀기 방법">
                <button
                    v-for="one in modes"
                    :key="one"
                    type="button"
                    role="radio"
                    :aria-checked="mode === one"
                    class="testing-user-start-mode-button"
                    :class="{ 'testing-user-start-mode-button-active' : mode === one }"
                    @click="mode = one"
                >
                    <span class="testing-user-start-mode-check">
                        <UserCommonIcon name="check" :size="16" :stroke="2.6" />
                    </span>
                    <b class="testing-user-start-mode-title">{{ MODE_LABEL[one] }}</b>
                    <span class="testing-user-start-mode-desc">{{ MODE_DESC[one] }}</span>
                    <span class="testing-user-start-mode-time">
                        <UserCommonIcon name="clock" :size="16" />
                        {{ timeText(one) }}
                    </span>
                </button>
            </div>

            <p v-if="target.doing" class="testing-user-start-warn-text">처음부터 다시 풀면 풀던 답은 지워집니다.</p>

            <div class="testing-user-start-button-box">
                <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" @click="close">취소</button>
                <button
                    type="button"
                    class="testing-user-common-pill-button testing-user-common-pill-button-main"
                    :disabled="starting"
                    @click="start(mode, Boolean(target.doing))"
                >
                    {{ target.doing ? '처음부터 다시 풀기' : '시작하기' }}
                    <UserCommonIcon name="right" :size="18" :stroke="2.4" />
                </button>
            </div>
        </div>
    </a-modal>
</template>
