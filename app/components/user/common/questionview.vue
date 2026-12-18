<script setup lang="ts">
import { message } from 'ant-design-vue';

/**
 * 문항 풀이 보기
 * @description
 *  - 채점 결과 · 오답노트 · 연습 모드에서 한 문항의 정답을 펼쳐 보이는 부품이다
 *  - 위에서부터 문제(hideBody 면 숨김) · 보기(객관식) 또는 내 답 · 인정 답안(실기)(hideChoices 면 숨김) · 해설 · 내 메모
 *  - 연습 모드 풀이 화면은 문제 · 보기를 이미 그리고 있으므로 hideBody · hideChoices 로 해설 · 메모만 붙인다
 *  - 객관식 보기는 정답 보기에 남색 테두리와 「정답」 표, 내가 고른 보기에 「내 답」 표를 붙인다. 내 답이 틀렸으면 그 보기는 붉은 테두리다
 *  - 실기는 내 답을 적은 그대로(줄바꿈 유지), 인정 답안을 칩으로 보인다. 내 답이 비었으면 「입력하지 않음」
 *  - 해설이 없으면 「등록된 해설이 없습니다. 내 메모에 풀이를 남겨 두세요.」. 해설 출처가 있으면 아래 작게 적는다
 *  - memo 가 있으면(오답노트에 담긴 문항) 내 메모 입력란과 「메모 저장」 단추를 둔다. 저장되면 「저장되었습니다.」 를 띄우고 saved 를 알린다
 * @author ky
 */

const props = defineProps<{
    questionId : string;
    qtype : 'choice' | 'short';
    body? : string;
    choices : string[];
    answer : number[];
    answerText : string[];
    explanation : string;
    explanationSource? : string;
    mine : number | string | null | undefined;
    memo? : string | null;
    hideBody? : boolean;
    hideChoices? : boolean;
}>();

const emit = defineEmits<{ saved : [ memo : string ] }>();

const draft = ref<string>(props.memo ?? '');
const saving = ref<boolean>(false);

watch(() => props.memo, value => {
    draft.value = value ?? '';
});

const isAnswer = (index : number) : boolean => props.answer.includes(index + 1);
const isMine = (index : number) : boolean => props.mine === index + 1;

const onSave = async () => {
    saving.value = true;

    try {
        await useApi().post('/wrong/memo', { questionId : props.questionId, memo : draft.value });
        message.success('저장되었습니다.');
        emit('saved', draft.value);
    } catch {
        return;
    } finally {
        saving.value = false;
    }
};
</script>

<template>
    <div class="testing-user-common-question-box">
        <div v-if="!hideBody" class="testing-user-common-question-body" v-html="body" />

        <ol v-if="!hideChoices && qtype === 'choice'" class="testing-user-common-question-choice-list">
            <li
                v-for="(choice, index) in choices"
                :key="index"
                class="testing-user-common-question-choice-item"
                :class="{
                    'testing-user-common-question-choice-answer' : isAnswer(index),
                    'testing-user-common-question-choice-wrong' : isMine(index) && !isAnswer(index),
                }"
            >
                <i class="testing-user-common-question-choice-no">{{ index + 1 }}</i>
                <span class="testing-user-common-question-choice-text" v-html="choice" />
                <span class="testing-user-common-question-choice-tag-box">
                    <em v-if="isAnswer(index)" class="testing-user-common-question-choice-tag">정답</em>
                    <em v-if="isMine(index)" class="testing-user-common-question-choice-tag testing-user-common-question-choice-tag-mine">내 답</em>
                </span>
            </li>
        </ol>

        <div v-else-if="!hideChoices" class="testing-user-common-question-short-box">
            <div class="testing-user-common-question-short-item">
                <b class="testing-user-common-question-short-label">내 답</b>
                <pre v-if="typeof mine === 'string' && mine" class="testing-user-common-question-short-mine">{{ mine }}</pre>
                <span v-else class="testing-user-common-question-short-none">입력하지 않음</span>
            </div>
            <div class="testing-user-common-question-short-item">
                <b class="testing-user-common-question-short-label">정답</b>
                <div class="testing-user-common-question-short-answer-box">
                    <pre v-for="(one, index) in answerText" :key="index" class="testing-user-common-question-short-answer">{{ one }}</pre>
                </div>
            </div>
        </div>

        <div class="testing-user-common-question-explain-box">
            <b class="testing-user-common-question-explain-title">
                <UserCommonIcon name="book" :size="18" />
                해설
            </b>
            <p v-if="explanation" class="testing-user-common-question-explain-text">{{ explanation }}</p>
            <p v-else class="testing-user-common-question-explain-none">등록된 해설이 없습니다. 내 메모에 풀이를 남겨 두세요.</p>
            <small v-if="explanationSource" class="testing-user-common-question-explain-source">해설 출처 : {{ explanationSource }}</small>
        </div>

        <div v-if="memo !== undefined && memo !== null" class="testing-user-common-question-memo-box">
            <b class="testing-user-common-question-memo-title">
                <UserCommonIcon name="memo" :size="18" />
                내 메모
            </b>
            <a-textarea v-model:value="draft" :auto-size="{ minRows : 2, maxRows : 8 }" :maxlength="2000" placeholder="헷갈린 이유나 외울 내용을 적어 두세요." />
            <div class="testing-user-common-question-memo-button-box">
                <button type="button" class="testing-user-common-row-button testing-user-common-row-button-navy" :disabled="saving" @click="onSave">메모 저장</button>
            </div>
        </div>
    </div>
</template>
