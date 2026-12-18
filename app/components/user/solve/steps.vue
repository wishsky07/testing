<script setup lang="ts">
import type { AttemptQuestionType } from '~/types/exam';

/**
 * 과목 단계 막대
 * @description
 *  - 문제 풀이 화면 맨 위 제목 영역 아래 경계에 반쯤 걸쳐 놓이는 흰 알약 막대다. 과목마다 한 칸, 칸 사이에 오른쪽 화살표
 *  - 칸에는 「N과목 과목명」(numbered 일 때) 과 표기한 수 / 과목 문항 수
 *  - 지금 보는 문항의 과목 칸은 남색 그라데이션, 모두 표기한 과목은 체크 표시와 남색 글씨
 *  - 칸을 누르면 그 과목의 첫 문항으로 간다(go). 휴대폰에서는 칸이 따로 떨어진 알약이 되어 옆으로 밀어 본다
 * @author ky
 */

const props = defineProps<{
    subjects : string[];
    questions : AttemptQuestionType[];
    answers : Record<string, number | string>;
    current : string;
    numbered? : boolean;
}>();

const emit = defineEmits<{ go : [ index : number ] }>();

const steps = computed(() => props.subjects.map((subject, index) => {
    const items = props.questions.map((question, at) => ({ question, at })).filter(one => one.question.subject === subject);
    const filled = items.filter(one => isFilled(one.question.qtype, props.answers[one.question.id])).length;

    return {
        subject,
        label : props.numbered ? `${index + 1}과목 ${subject}` : subject,
        first : items[0]?.at ?? -1,
        filled,
        total : items.length,
        done : items.length > 0 && filled === items.length,
    };
}).filter(one => one.total));
</script>

<template>
    <div class="testing-user-solve-step-box">
        <template v-for="(step, index) in steps" :key="step.subject">
            <span v-if="index" class="testing-user-solve-step-sep" aria-hidden="true">
                <UserCommonIcon name="right" :size="18" :stroke="2" />
            </span>
            <button
                type="button"
                class="testing-user-solve-step-button"
                :class="{ 'testing-user-solve-step-button-done' : step.done, 'testing-user-solve-step-button-active' : step.subject === current }"
                :aria-current="step.subject === current ? 'step' : undefined"
                @click="emit('go', step.first)"
            >
                <b class="testing-user-solve-step-title">
                    <UserCommonIcon v-if="step.done" name="check" :size="15" :stroke="2.6" />
                    {{ step.label }}
                </b>
                <span class="testing-user-solve-step-count">{{ step.filled }} / {{ step.total }}</span>
            </button>
        </template>
    </div>
</template>
