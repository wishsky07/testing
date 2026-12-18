<script setup lang="ts">
import { Modal } from 'ant-design-vue';
import { MODE_LABEL, SOURCE_LABEL } from '~/constants/exam';
import type { AttemptListRowType } from '~/types/exam';

/**
 * 응시 목록
 * @description
 *  - 응시 기록(나의 기록 · 2027 모의고사)을 시험지 목록과 같은 행 박스로 그린다
 *  - 칸은 왼쪽부터 이름 · 구분(회차 · 모의고사 · 과목별 · 랜덤 · 오답 · 다시 풀기) · 모드(실전 · 연습) · 푼 날 · 점수(합격 · 불합격 · 합격 여부를 가리지 않는 응시는 맞힌 수) · 걸린 시간 · 상태 · 단추
 *  - 풀던 응시는 「N / 전체 풀이 중」 과 진행 막대, 단추는 「이어서 풀기」. 다 푼 응시는 「결과 보기」
 *  - removable 이면 맨 끝에 삭제 단추(휴지통)를 두고, 누르면 「삭제하시겠습니까?」 를 물은 뒤 remove 를 알린다
 *  - 휴대폰 화면에서는 이름 · 한 줄 요약 · 단추만 남긴다
 *  - 목록이 비면 empty 글(없으면 「응시 기록이 없습니다.」)을 보인다
 * @author ky
 */

defineProps<{ rows : AttemptListRowType[]; removable? : boolean; empty? : string }>();

const emit = defineEmits<{ remove : [ row : AttemptListRowType ] }>();

const summary = (row : AttemptListRowType) : string => {
    if (row.status === 'doing') return `${row.answered} / ${row.total} 풀이 중 · ${MODE_LABEL[row.mode]}`;

    return `${formatScore(row.score)}점 · ${row.correctCount} / ${row.total} 정답`;
};

const onRemove = (row : AttemptListRowType) => {
    Modal.confirm({
        title : '삭제하시겠습니까?',
        content : `「${row.title}」 응시 기록을 삭제합니다. 오답노트는 그대로 남습니다.`,
        okText : '삭제',
        okType : 'danger',
        cancelText : '취소',
        onOk : () => emit('remove', row),
    });
};
</script>

<template>
    <div class="testing-user-common-exam-wrap">
        <div v-if="rows.length" class="testing-user-common-exam-list-box testing-user-common-exam-list-attempt">
            <div class="testing-user-common-exam-row-box testing-user-common-exam-row-head">
                <span>응시</span>
                <span>구분</span>
                <span>모드</span>
                <span>푼 날</span>
                <span>점수</span>
                <span>걸린 시간</span>
                <span>상태</span>
                <span />
            </div>

            <div v-for="row in rows" :key="row.id" class="testing-user-common-exam-row-box">
                <span class="testing-user-common-exam-row-title">{{ row.title }}</span>
                <span class="testing-user-common-exam-row-mobile">{{ summary(row) }}</span>
                <span class="testing-user-common-exam-row-chip">
                    <span class="testing-user-common-chip testing-user-common-chip-gray">{{ SOURCE_LABEL[row.source] }}</span>
                </span>
                <span class="testing-user-common-exam-row-count">{{ MODE_LABEL[row.mode] }}</span>
                <span class="testing-user-common-exam-row-date">{{ formatDate(row.finishedAt ?? row.startedAt) }}</span>
                <span class="testing-user-common-exam-row-score">
                    <template v-if="row.status === 'done'">
                        <b class="testing-user-common-exam-row-score-value">{{ formatScore(row.score) }}점</b>
                        <span v-if="row.passed !== null" class="testing-user-common-chip" :class="{ 'testing-user-common-chip-gray' : !row.passed }">{{ row.passed ? '합격' : '불합격' }}</span>
                        <span v-else class="testing-user-common-exam-row-none">{{ row.correctCount }} / {{ row.total }}</span>
                    </template>
                    <span v-else class="testing-user-common-exam-row-none">-</span>
                </span>
                <span class="testing-user-common-exam-row-last">{{ formatDuration(row.elapsedSec) }}</span>
                <span class="testing-user-common-exam-row-state">
                    <template v-if="row.status === 'doing'">
                        <span class="testing-user-common-exam-row-doing">{{ row.answered }} / {{ row.total }} 풀이 중</span>
                        <span class="testing-user-common-progress-bar"><i :style="{ width : `${Math.round(row.answered / Math.max(1, row.total) * 100)}%` }" /></span>
                    </template>
                    <span v-else>완료</span>
                </span>
                <span class="testing-user-common-exam-row-action">
                    <NuxtLink
                        :to="row.status === 'doing' ? `/solve/${row.id}` : `/result/${row.id}`"
                        class="testing-user-common-row-button"
                        :class="{ 'testing-user-common-row-button-main' : row.status === 'doing' }"
                    >
                        {{ row.status === 'doing' ? '이어서 풀기' : '결과 보기' }}
                    </NuxtLink>
                    <button v-if="removable" type="button" class="testing-user-common-row-icon-button" aria-label="응시 기록 삭제" @click="onRemove(row)">
                        <UserCommonIcon name="trash" :size="18" />
                    </button>
                </span>
            </div>
        </div>

        <a-empty v-else :description="empty ?? '응시 기록이 없습니다.'" class="testing-user-common-empty-box" />
    </div>
</template>
