<script setup lang="ts">
import type { AttemptQuestionType } from '~/types/exam';

/**
 * 채점 결과 한 문항
 * @description
 *  - 채점 결과 화면 문항 목록의 행 박스 하나다. 접힌 줄에는 맞음(남색 체크) · 틀림(붉은 X) · 안 풂(회색) 동그라미 · 번호 · 과목 칩 · 문제 한 줄(두 줄까지) · 내 답 / 정답 · 펼침 단추
 *  - 펼치면(open) 문항 풀이 보기(questionview.vue — 문제 · 보기의 정답과 내 답 · 해설 · 오답노트에 담긴 문항이면 내 메모)
 *  - 실기 문항은 펼친 안에 자동 채점 결과와 「맞음 / 틀림」 고치기(a-segmented)를 둔다. 고르면 mark 를 알리고, 화면이 다시 채점한 점수를 받는다
 * @author ky
 */

const props = defineProps<{ question : AttemptQuestionType; mine : number | string | undefined; open : boolean; marking? : boolean; numbered? : boolean }>();

const emit = defineEmits<{ toggle : []; mark : [ correct : boolean ] }>();

const filled = computed<boolean>(() => isFilled(props.question.qtype, props.mine));

const state = computed<'good' | 'bad' | 'none'>(() => (props.question.correct ? 'good' : filled.value ? 'bad' : 'none'));

const plain = computed<string>(() =>
    props.question.body.replace(/<br\s*\/?>/gi, ' ').replace(/<img[^>]*>/gi, '[그림]').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());

const mineText = computed<string>(() => {
    if (!filled.value) return '안 풂';
    if (props.question.qtype === 'choice') return `${props.mine}번`;

    const text = String(props.mine).replace(/\s+/g, ' ').trim();

    return text.length > 14 ? `${text.slice(0, 14)}…` : text;
});

const answerText = computed<string>(() => {
    if (props.question.qtype === 'choice') return (props.question.answer ?? []).map(one => `${one}번`).join(' · ');

    const text = (props.question.answerText ?? [])[0] ?? '';

    return text.length > 14 ? `${text.slice(0, 14)}…` : text;
});
</script>

<template>
    <div class="testing-user-result-item-box" :class="[ `testing-user-result-item-${state}`, { 'testing-user-result-item-open' : open } ]">
        <button type="button" class="testing-user-result-item-head-button" :aria-expanded="open" @click="emit('toggle')">
            <span class="testing-user-result-item-state" :aria-label="state === 'good' ? '맞음' : state === 'bad' ? '틀림' : '안 풂'">
                <UserCommonIcon :name="state === 'good' ? 'check' : state === 'bad' ? 'x' : 'minus'" :size="16" :stroke="2.8" />
            </span>
            <span class="testing-user-result-item-no">{{ question.no }}</span>
            <span class="testing-user-result-item-text-box">
                <span class="testing-user-result-item-meta">
                    <span class="testing-user-common-chip">{{ numbered ? `${question.subjectNo}과목 ` : '' }}{{ question.subject }}</span>
                    <span v-if="question.qtype === 'short' && question.correct !== question.autoCorrect" class="testing-user-common-chip testing-user-common-chip-good">직접 고침</span>
                    <span class="testing-user-result-item-origin">{{ question.origin }}</span>
                </span>
                <span class="testing-user-result-item-question">{{ plain }}</span>
            </span>
            <span class="testing-user-result-item-answer-box">
                <span class="testing-user-result-item-answer">내 답 <b>{{ mineText }}</b></span>
                <span class="testing-user-result-item-answer">정답 <b>{{ answerText }}</b></span>
            </span>
            <span class="testing-user-result-item-arrow">
                <UserCommonIcon name="down" :size="20" :stroke="2.2" />
            </span>
        </button>

        <div v-if="open" class="testing-user-result-item-detail-box">
            <div v-if="question.qtype === 'short' && filled" class="testing-user-solve-self-box">
                <p class="testing-user-solve-self-text">
                    자동 채점은 「{{ question.autoCorrect ? '맞음' : '틀림' }}」 입니다. 표기만 달라 결과가 맞지 않으면 직접 고쳐 주세요. 점수를 다시 계산합니다.
                </p>
                <a-segmented
                    :value="question.correct ? 'good' : 'bad'"
                    :disabled="marking"
                    :options="[ { value : 'good', label : '맞음으로 처리' }, { value : 'bad', label : '틀림으로 처리' } ]"
                    @change="value => emit('mark', value === 'good')"
                />
            </div>
            <UserCommonQuestionview
                :question-id="question.id"
                :qtype="question.qtype"
                :body="question.body"
                :choices="question.choices"
                :answer="question.answer ?? []"
                :answer-text="question.answerText ?? []"
                :explanation="question.explanation ?? ''"
                :explanation-source="question.explanationSource"
                :mine="mine"
                :memo="question.inNote ? question.memo : null"
                @saved="value => (question.memo = value)"
            />
        </div>
    </div>
</template>
