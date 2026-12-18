<script setup lang="ts">
import { message } from 'ant-design-vue';
import type { UploadRequestOption } from 'ant-design-vue/es/vc-upload/interface';
import type { AdminQuestionFormType, AdminQuestionType, AdminSetType } from '~/types/admin';

/**
 * 문항 등록 · 수정 서랍
 * @description
 *  - 시험지 문항 화면이 오른쪽에서 여는 서랍(a-drawer, 휴대폰은 화면 너비)이다. value 가 있으면 수정, 없으면 등록이다. 등록할 때 입력란은 비워 둔다
 *  - 위에서부터 번호 · 과목(그 시험지 과목) · 유형(객관식 · 주관식)
 *  - 문제 — 입력란(줄바꿈은 그대로 줄바꿈, 코드는 <pre> 와 </pre> 사이, 표는 <table> 태그). 「그림 업로드」 로 png · jpg · gif · webp(2MB)를 올리면 문제 끝에 그림이 들어간다
 *  - 미리보기 — 문제를 사용자 화면과 같은 모양으로 그린다(그림 주소는 그림 창구 주소로 바꿔서)
 *  - 객관식 — 보기 1 ~ 5(빈 보기는 뒤에서부터 뺀다)와 정답 번호(여러 개면 모두 정답). 주관식 — 인정 답안(입력 후 Enter, 하나라도 같으면 정답. 띄어쓰기 · 대소문자는 무시)
 *  - 해설 — 5,000자까지
 *  - 「저장」 — 문제의 줄바꿈을 <br> 로 바꿔(<pre> 안은 그대로) 서버에 보낸다. 서버가 허용한 태그만 남기고 저장한다. 저장되면 「저장되었습니다.」 와 saved 를 알리고 닫는다
 *  - 서버에 저장된 문제의 <br> 는 입력란에서 줄바꿈으로 보인다
 * @author ky
 */

const props = defineProps<{ set : AdminSetType; value : AdminQuestionType | null; imageBase : string; nextNo : number }>();

const open = defineModel<boolean>('open', { required : true });

const emit = defineEmits<{ saved : [] }>();

const empty = () : AdminQuestionFormType => ({
    id : null,
    no : null,
    subject : undefined,
    qtype : props.set.kind === 'practical' ? 'short' : 'choice',
    body : '',
    choices : [ '', '', '', '' ],
    answer : [],
    answerText : [],
    explanation : '',
});

const form = ref<AdminQuestionFormType>(empty());
const saving = ref<boolean>(false);
const uploading = ref<boolean>(false);

const subjectOptions = computed(() => props.set.subjects.map((value, index) => ({ value, label : `${index + 1}. ${value}` })));

const answerOptions = computed(() => form.value.choices.map((_, index) => ({ value : index + 1, label : `${index + 1}번` })));

const toEdit = (html : string) : string => html.replace(/<br\s*\/?>/gi, '\n');

const toSave = (text : string) : string => {
    const parts = text.split(/(<pre>[\s\S]*?<\/pre>)/g);

    return parts.map(part => (part.startsWith('<pre>') ? part : part.replace(/\r?\n/g, '<br>'))).join('').trim();
};

const preview = computed<string>(() => toSave(form.value.body).replaceAll('{{img}}', props.imageBase));

watch(open, value => {
    if (!value) return;

    const one = props.value;

    form.value = one
        ? {
            id : one.id,
            no : one.no,
            subject : one.subject,
            qtype : one.qtype,
            body : toEdit(one.body),
            choices : one.qtype === 'choice' ? one.choices.map(toEdit) : [ '', '', '', '' ],
            answer : [ ...one.answer ],
            answerText : [ ...one.answerText ],
            explanation : one.explanation,
        }
        : empty();
});

const addChoice = () => {
    if (form.value.choices.length < 5) form.value.choices.push('');
};

const removeChoice = () => {
    if (form.value.choices.length <= 2) return;

    form.value.choices.pop();
    form.value.answer = form.value.answer.filter(one => one <= form.value.choices.length);
};

const onUpload = async (option : UploadRequestOption) => {
    const data = new FormData();
    data.append('file', option.file as Blob);
    uploading.value = true;

    try {
        const res = await useApi().post<{ src : string }>('/admin/image/upload', data);
        form.value.body = `${form.value.body.trimEnd()}${form.value.body.trim() ? '\n' : ''}<img src="${res.src}" alt="">`;
        message.success('그림을 넣었습니다.');
    } catch {
        return;
    } finally {
        uploading.value = false;
    }
};

const onSave = async () => {
    saving.value = true;

    try {
        await useApi().post('/admin/question/save', {
            setId : props.set.id,
            id : form.value.id,
            no : form.value.no,
            subject : form.value.subject,
            qtype : form.value.qtype,
            body : toSave(form.value.body),
            choices : form.value.qtype === 'choice' ? form.value.choices.map(toSave) : [],
            answer : form.value.answer,
            answerText : form.value.answerText,
            explanation : form.value.explanation,
        });
        message.success('저장되었습니다.');
        open.value = false;
        emit('saved');
    } catch {
        return;
    } finally {
        saving.value = false;
    }
};
</script>

<template>
    <a-drawer v-model:open="open" :title="value ? `${value.no}번 문항 수정` : '문항 등록'" width="min(760px, 100vw)" destroy-on-close class="testing-admin-question-drawer">
        <a-form layout="vertical" class="testing-admin-form-box">
            <a-row :gutter="16">
                <a-col :xs="12" :sm="6">
                    <a-form-item label="번호" required>
                        <a-input-number v-model:value="form.no" :min="1" :max="500" style="width: 100%" :placeholder="String(nextNo)" />
                    </a-form-item>
                </a-col>
                <a-col :xs="12" :sm="10">
                    <a-form-item label="과목" required>
                        <a-select v-model:value="form.subject" :options="subjectOptions" placeholder="과목 선택" />
                    </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="8">
                    <a-form-item label="유형" required>
                        <a-radio-group v-model:value="form.qtype" button-style="solid">
                            <a-radio-button value="choice">객관식</a-radio-button>
                            <a-radio-button value="short">주관식</a-radio-button>
                        </a-radio-group>
                    </a-form-item>
                </a-col>
            </a-row>

            <a-form-item label="문제" required extra="줄바꿈은 그대로 줄바꿈이 됩니다. 코드는 <pre> 와 </pre> 사이에, 표는 <table> 태그로 입력합니다.">
                <a-textarea v-model:value="form.body" :auto-size="{ minRows : 5, maxRows : 18 }" placeholder="문제를 입력해 주세요." class="testing-admin-form-code-input" />
                <div class="testing-admin-form-upload-box">
                    <a-upload :show-upload-list="false" accept="image/png,image/jpeg,image/gif,image/webp" :custom-request="onUpload">
                        <button type="button" class="testing-user-common-row-button" :disabled="uploading">
                            <UserCommonIcon name="image" :size="16" />
                            그림 업로드
                        </button>
                    </a-upload>
                    <small class="testing-admin-form-help">png · jpg · gif · webp, 2MB 까지. 문제 끝에 들어갑니다.</small>
                </div>
            </a-form-item>

            <div v-if="form.body.trim()" class="testing-admin-form-preview-box">
                <b class="testing-admin-form-preview-title">미리보기</b>
                <div class="testing-user-solve-question-body testing-admin-form-preview-body" v-html="preview" />
            </div>

            <template v-if="form.qtype === 'choice'">
                <a-form-item label="보기" required>
                    <div class="testing-admin-form-choice-box">
                        <a-input v-for="(_, index) in form.choices" :key="index" v-model:value="form.choices[index]" :placeholder="`${index + 1}번 보기`">
                            <template #prefix><b class="testing-admin-form-choice-no">{{ index + 1 }}</b></template>
                        </a-input>
                    </div>
                    <a-space class="margin-top-10">
                        <button type="button" class="testing-user-common-row-button" :disabled="form.choices.length >= 5" @click="addChoice">보기 추가</button>
                        <button type="button" class="testing-user-common-row-button" :disabled="form.choices.length <= 2" @click="removeChoice">마지막 보기 삭제</button>
                    </a-space>
                </a-form-item>
                <a-form-item label="정답" required extra="여러 개를 고르면 그 가운데 하나만 골라도 정답으로 채점합니다(모두 정답 처리된 문항).">
                    <a-checkbox-group v-model:value="form.answer" :options="answerOptions" />
                </a-form-item>
            </template>

            <a-form-item v-else label="인정 답안" required extra="답안을 입력하고 Enter 를 누릅니다. 하나라도 같으면 정답이며 띄어쓰기 · 대소문자는 무시합니다.">
                <a-select v-model:value="form.answerText" mode="tags" :open="false" placeholder="인정 답안 입력" />
            </a-form-item>

            <a-form-item label="해설">
                <a-textarea v-model:value="form.explanation" :auto-size="{ minRows : 3, maxRows : 12 }" :maxlength="5000" placeholder="해설을 입력해 주세요." />
            </a-form-item>
        </a-form>

        <template #footer>
            <div class="testing-admin-form-footer-box">
                <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-white" @click="open = false">취소</button>
                <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" :disabled="saving" @click="onSave">저장</button>
            </div>
        </template>
    </a-drawer>
</template>
