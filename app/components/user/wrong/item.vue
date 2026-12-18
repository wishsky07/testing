<script setup lang="ts">
import { Modal } from 'ant-design-vue';
import { SUBJECTS_2020 } from '~/constants/exam';
import type { WrongRowType } from '~/types/exam';

/**
 * 오답노트 한 문항
 * @description
 *  - 오답노트 목록의 행 박스 하나다. 접힌 줄에는 과목 칩 · 어느 시험지 몇 번 · 문제 한 줄(두 줄까지) · 틀린 횟수 · 다시 맞힌 횟수 · 마지막으로 틀린 날 · 펼침 단추
 *  - 다시 맞힌 문항은 「다시 맞힘」 칩을 붙이고 글씨를 옅게 한다
 *  - 펼치면(open) 문항 풀이 보기(questionview.vue — 문제 · 보기의 정답과 내 답 · 해설 · 내 메모)와 단추 둘
 *    - 「다시 맞힘으로 표시」 / 「다시 풀 문제로 되돌리기」 — 상태를 바꾸고 change 를 알린다
 *    - 「오답노트에서 빼기」 — 「삭제하시겠습니까?」 를 물은 뒤 빼고 remove 를 알린다
 *  - 메모를 저장하면 그 값을 행에 반영한다(memo 알림)
 * @author ky
 */

const props = defineProps<{ row : WrongRowType; open : boolean }>();

const emit = defineEmits<{
    toggle : [];
    change : [ resolved : boolean ];
    remove : [];
    memo : [ memo : string ];
}>();

const plain = computed<string>(() =>
    props.row.body.replace(/<br\s*\/?>/gi, ' ').replace(/<img[^>]*>/gi, '[그림]').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());

const subjectNo = computed<number>(() => SUBJECTS_2020.indexOf(props.row.subject) + 1);

const onResolve = async () => {
    await useApi().post('/wrong/resolve', { questionId : props.row.questionId, resolved : !props.row.resolved });
    emit('change', !props.row.resolved);
};

const onRemove = () => {
    Modal.confirm({
        title : '삭제하시겠습니까?',
        content : '이 문항을 오답노트에서 뺍니다. 적어 둔 메모도 함께 지워집니다.',
        okText : '삭제',
        okType : 'danger',
        cancelText : '취소',
        onOk : async () => {
            await useApi().post(`/wrong/delete/${props.row.questionId}`);
            emit('remove');
        },
    });
};
</script>

<template>
    <div class="testing-user-wrong-item-box" :class="{ 'testing-user-wrong-item-open' : open, 'testing-user-wrong-item-resolved' : row.resolved }">
        <button type="button" class="testing-user-wrong-item-head-button" :aria-expanded="open" @click="emit('toggle')">
            <span class="testing-user-wrong-item-text-box">
                <span class="testing-user-wrong-item-meta">
                    <span class="testing-user-common-chip">{{ subjectNo ? `${subjectNo}과목 ` : '' }}{{ row.subject }}</span>
                    <span v-if="row.resolved" class="testing-user-common-chip testing-user-common-chip-good">다시 맞힘</span>
                    {{ row.setTitle.replace(' 필기 기출', '') }} {{ row.no }}번
                </span>
                <span class="testing-user-wrong-item-question">{{ plain }}</span>
            </span>
            <span class="testing-user-wrong-item-count-box">
                <span class="testing-user-wrong-item-count">{{ row.wrongCount }}번 틀림</span>
                <span v-if="row.rightCount" class="testing-user-wrong-item-right">다시 맞힘 {{ row.rightCount }}</span>
                <span class="testing-user-wrong-item-date">{{ formatDate(row.lastWrongAt) }}</span>
            </span>
            <span class="testing-user-wrong-item-arrow">
                <UserCommonIcon name="down" :size="20" :stroke="2.2" />
            </span>
        </button>

        <div v-if="open" class="testing-user-wrong-item-detail-box">
            <UserCommonQuestionview
                :question-id="row.questionId"
                :qtype="row.qtype"
                :body="row.body"
                :choices="row.choices"
                :answer="row.answer"
                :answer-text="row.answerText"
                :explanation="row.explanation"
                :explanation-source="row.explanationSource"
                :mine="row.lastAnswer"
                :memo="row.memo"
                @saved="value => emit('memo', value)"
            />
            <div class="testing-user-wrong-item-button-box">
                <button type="button" class="testing-user-common-row-button testing-user-common-row-button-navy" @click="onResolve">
                    {{ row.resolved ? '다시 풀 문제로 되돌리기' : '다시 맞힘으로 표시' }}
                </button>
                <button type="button" class="testing-user-common-row-button" @click="onRemove">
                    <UserCommonIcon name="trash" :size="16" />
                    오답노트에서 빼기
                </button>
            </div>
        </div>
    </div>
</template>
