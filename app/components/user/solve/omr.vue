<script setup lang="ts">
import type { AttemptQuestionType } from '~/types/exam';

/**
 * 답안표
 * @description
 *  - 문제 풀이 화면 오른쪽(휴대폰은 아래에서 올라오는 답안표 서랍)에 놓인다. 맨 위 제목 「답안 표기」 와 표기한 수 / 전체
 *  - 그 아래 표 보는 법 — 실전 모드는 표기함 · 표시해 둠 · 표기 안 함, 연습 모드는 맞힘 · 틀림 · 안 풂
 *  - 번호 동그라미 한 줄에 10개. 과목이 차례대로 이어지는 응시(회차 · 모의고사)는 과목마다 나눠 「N과목 과목명」 을 붙이고, 과목이 섞인 응시(랜덤 · 오답)는 한 덩어리로 보인다
 *  - 지금 보는 문항은 파란 테두리. 동그라미를 누르면 그 문항으로 간다(go)
 *  - marks — 연습 모드에서 문항마다 맞음(true) · 틀림(false) · 아직(null)
 *  - numbered — 필기처럼 과목에 번호를 붙일지
 * @author ky
 */

const props = defineProps<{
    questions : AttemptQuestionType[];
    answers : Record<string, number | string>;
    flags : string[];
    current : number;
    marks? : Record<string, boolean | null> | null;
    numbered? : boolean;
}>();

const emit = defineEmits<{ go : [ index : number ] }>();

type CellType = { question : AttemptQuestionType; index : number };

const filledCount = computed<number>(() => props.questions.filter(one => isFilled(one.qtype, props.answers[one.id])).length);

const groups = computed<{ label : string; cells : CellType[] }[]>(() => {
    const runs : { subject : string; subjectNo : number; cells : CellType[] }[] = [];

    props.questions.forEach((question, index) => {
        const last = runs[runs.length - 1];

        if (last && last.subject === question.subject) last.cells.push({ question, index });
        else runs.push({ subject : question.subject, subjectNo : question.subjectNo, cells : [ { question, index } ] });
    });

    const distinct = new Set(runs.map(one => one.subject)).size;

    if (runs.length !== distinct || runs.length < 2) return [ { label : '', cells : runs.flatMap(one => one.cells) } ];

    return runs.map(one => ({ label : props.numbered ? `${one.subjectNo}과목 ${one.subject}` : one.subject, cells : one.cells }));
});

const cellClass = (cell : CellType) => {
    const mark = props.marks ? props.marks[cell.question.id] : undefined;

    return {
        'testing-user-solve-omr-cell-filled' : !props.marks && isFilled(cell.question.qtype, props.answers[cell.question.id]),
        'testing-user-solve-omr-cell-flagged' : !props.marks && props.flags.includes(cell.question.id),
        'testing-user-solve-omr-cell-good' : mark === true,
        'testing-user-solve-omr-cell-bad' : mark === false,
        'testing-user-solve-omr-cell-current' : cell.index === props.current,
    };
};

const cellLabel = (cell : CellType) : string => {
    const mark = props.marks ? props.marks[cell.question.id] : undefined;
    const state = mark === true ? '맞힘' : mark === false ? '틀림' : isFilled(cell.question.qtype, props.answers[cell.question.id]) ? '표기함' : '표기 안 함';

    return `${cell.question.no}번 ${state}${props.flags.includes(cell.question.id) ? ' · 표시해 둠' : ''}`;
};
</script>

<template>
    <div class="testing-user-solve-omr-box">
        <div class="testing-user-solve-omr-head-box">
            <h3 class="testing-user-solve-omr-title">답안 표기</h3>
            <span class="testing-user-solve-omr-count"><b>{{ filledCount }}</b> / {{ questions.length }} 표기</span>
        </div>
        <div class="testing-user-solve-omr-legend-box">
            <template v-if="marks">
                <span class="testing-user-solve-omr-legend"><i class="testing-user-solve-omr-legend-good" />맞힘</span>
                <span class="testing-user-solve-omr-legend"><i class="testing-user-solve-omr-legend-bad" />틀림</span>
                <span class="testing-user-solve-omr-legend"><i />안 풂</span>
            </template>
            <template v-else>
                <span class="testing-user-solve-omr-legend"><i class="testing-user-solve-omr-legend-filled" />표기함</span>
                <span class="testing-user-solve-omr-legend"><i class="testing-user-solve-omr-legend-flagged" />표시해 둠</span>
                <span class="testing-user-solve-omr-legend"><i />표기 안 함</span>
            </template>
        </div>
        <div class="testing-user-solve-omr-group-wrap">
            <div v-for="(group, groupIndex) in groups" :key="groupIndex" class="testing-user-solve-omr-group-box">
                <p v-if="group.label" class="testing-user-solve-omr-group-title">{{ group.label }}</p>
                <div class="testing-user-solve-omr-cell-box">
                    <button
                        v-for="cell in group.cells"
                        :key="cell.question.id"
                        type="button"
                        class="testing-user-solve-omr-cell"
                        :class="cellClass(cell)"
                        :aria-label="cellLabel(cell)"
                        :aria-current="cell.index === current ? 'true' : undefined"
                        @click="emit('go', cell.index)"
                    >
                        {{ cell.question.no }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>
