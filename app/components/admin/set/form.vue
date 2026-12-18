<script setup lang="ts">
import { message } from 'ant-design-vue';
import { SUBJECTS_2020, SUBJECTS_2027, SYLLABUS_LABEL } from '~/constants/exam';
import type { AdminSetType } from '~/types/admin';

/**
 * 시험지 등록 · 수정 창
 * @description
 *  - 시험지 관리 · 시험지 문항 화면이 띄우는 창(a-modal)이다. value 가 있으면 수정, 없으면 등록이다. 등록할 때 입력란은 비워 둔다
 *  - 위에서부터 필기 · 실기 / 기출 · 연습문제(라디오) · 시험지 이름 · 연도 · 회차 · 시험일 · 출제기준 · 과목 · 제한 시간(분) · 출처 메모 · 정렬 순서 · 노출 여부
 *  - 과목은 직접 입력(입력 후 Enter)하거나 아래 단추(2020 기준 5과목 · 2027 기준 4과목 · 실기 3유형)로 한 번에 채운다. 순서가 과목 번호가 된다
 *  - 「저장」 을 누르면 서버가 값을 확인한다. 잘못된 값은 서버가 보낸 사유를 띄운다. 저장되면 「저장되었습니다.」 와 함께 saved(시험지 id)를 알리고 닫는다
 *  - 문항에 이미 쓰인 과목을 빼면 서버가 막는다
 * @author ky
 */

const props = defineProps<{ value : AdminSetType | null }>();

const open = defineModel<boolean>('open', { required : true });

const emit = defineEmits<{ saved : [ id : string ] }>();

type FormType = {
    kind : 'written' | 'practical' | undefined;
    category : 'past' | 'practice' | undefined;
    title : string;
    year : number | null;
    round : number | null;
    examDate : string | undefined;
    syllabus : string | undefined;
    subjects : string[];
    timeLimitMin : number | null;
    sourceNote : string;
    sort : number | null;
    isOpen : boolean;
};

const empty = () : FormType => ({
    kind : undefined,
    category : undefined,
    title : '',
    year : null,
    round : null,
    examDate : undefined,
    syllabus : undefined,
    subjects : [],
    timeLimitMin : null,
    sourceNote : '',
    sort : null,
    isOpen : true,
});

const form = ref<FormType>(empty());
const saving = ref<boolean>(false);

const syllabusOptions = Object.entries(SYLLABUS_LABEL).map(([ value, label ]) => ({ value, label }));

const presets = [
    { label : '2020 기준 5과목', subjects : SUBJECTS_2020 },
    { label : '2027 기준 4과목', subjects : SUBJECTS_2027 },
    { label : '실기 3유형', subjects : [ '단답형', '코드 결과', 'SQL' ] },
];

watch(open, value => {
    if (!value) return;

    const one = props.value;

    form.value = one
        ? {
            kind : one.kind,
            category : one.category,
            title : one.title,
            year : one.year,
            round : one.round,
            examDate : one.examDate ?? undefined,
            syllabus : one.syllabus,
            subjects : [ ...one.subjects ],
            timeLimitMin : one.timeLimitMin,
            sourceNote : one.sourceNote,
            sort : one.sort,
            isOpen : one.isOpen,
        }
        : empty();
});

const onSave = async () => {
    saving.value = true;

    try {
        const res = await useApi().post<{ id : string }>('/admin/set/save', { id : props.value?.id ?? null, ...form.value });
        message.success('저장되었습니다.');
        open.value = false;
        emit('saved', res.id);
    } catch {
        return;
    } finally {
        saving.value = false;
    }
};
</script>

<template>
    <a-modal v-model:open="open" :title="value ? '시험지 수정' : '시험지 등록'" :width="680" :confirm-loading="saving" ok-text="저장" cancel-text="취소" destroy-on-close @ok="onSave">
        <a-form layout="vertical" class="testing-admin-form-box">
            <a-row :gutter="16">
                <a-col :xs="24" :sm="12">
                    <a-form-item label="필기 · 실기" required>
                        <a-radio-group v-model:value="form.kind" button-style="solid">
                            <a-radio-button value="written">필기</a-radio-button>
                            <a-radio-button value="practical">실기</a-radio-button>
                        </a-radio-group>
                    </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12">
                    <a-form-item label="종류" required>
                        <a-radio-group v-model:value="form.category" button-style="solid">
                            <a-radio-button value="past">기출</a-radio-button>
                            <a-radio-button value="practice">연습문제</a-radio-button>
                        </a-radio-group>
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item label="시험지 이름" required>
                        <a-input v-model:value="form.title" :maxlength="100" placeholder="예) 2022년 2회 필기 기출" />
                    </a-form-item>
                </a-col>
                <a-col :xs="12" :sm="6">
                    <a-form-item label="연도">
                        <a-input-number v-model:value="form.year" :min="2000" :max="2100" style="width: 100%" placeholder="2022" />
                    </a-form-item>
                </a-col>
                <a-col :xs="12" :sm="6">
                    <a-form-item label="회차">
                        <a-input-number v-model:value="form.round" :min="1" :max="10" style="width: 100%" placeholder="2" />
                    </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12">
                    <a-form-item label="시험일">
                        <a-date-picker v-model:value="form.examDate" value-format="YYYY-MM-DD" style="width: 100%" placeholder="시험일 선택" />
                    </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12">
                    <a-form-item label="출제기준" required>
                        <a-select v-model:value="form.syllabus" :options="syllabusOptions" placeholder="출제기준 선택" />
                    </a-form-item>
                </a-col>
                <a-col :xs="24" :sm="12">
                    <a-form-item label="제한 시간(분)" required>
                        <a-input-number v-model:value="form.timeLimitMin" :min="10" :max="300" style="width: 100%" placeholder="150" />
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item label="과목" required extra="과목 이름을 입력하고 Enter 를 누릅니다. 입력한 순서가 과목 번호가 됩니다.">
                        <a-select v-model:value="form.subjects" mode="tags" :open="false" placeholder="과목 입력" />
                        <div class="testing-admin-form-preset-box">
                            <button v-for="preset in presets" :key="preset.label" type="button" class="testing-admin-form-preset-button" @click="form.subjects = [ ...preset.subjects ]">
                                {{ preset.label }}
                            </button>
                        </div>
                    </a-form-item>
                </a-col>
                <a-col :span="24">
                    <a-form-item label="출처 메모">
                        <a-input v-model:value="form.sourceNote" :maxlength="200" placeholder="예) 직접 만든 연습문제" />
                    </a-form-item>
                </a-col>
                <a-col :xs="12" :sm="12">
                    <a-form-item label="정렬 순서" extra="연습문제끼리의 순서입니다. 작을수록 앞입니다.">
                        <a-input-number v-model:value="form.sort" :min="-1000" :max="1000" style="width: 100%" placeholder="0" />
                    </a-form-item>
                </a-col>
                <a-col :xs="12" :sm="12">
                    <a-form-item label="사용자 화면 노출">
                        <a-switch v-model:checked="form.isOpen" checked-children="노출" un-checked-children="숨김" />
                    </a-form-item>
                </a-col>
            </a-row>
        </a-form>
    </a-modal>
</template>
