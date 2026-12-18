<script setup lang="ts">
import { Modal, message } from 'ant-design-vue';
import template from '~/assets/file/admin/question-bulk-template.xlsx?url';
import type { AdminBulkRowType, AdminQuestionType, AdminSetType } from '~/types/admin';

/**
 * 문항 일괄 등록
 * @description
 *  - 주소 /admin/bulk(?set=시험지id). 엑셀 양식에 적은 문항을 한 시험지에 한 번에 등록한다(관리자 계정만, 한 번에 500문항)
 *  - 제목 줄 — 「문항 일괄 등록」 과 안내, 오른쪽 「양식 다운로드」(app/assets 의 xlsx — 문항 시트와 작성 안내 시트)
 *  - 1. 시험지 선택 — 시험지 목록(a-select, 이름 찾기). 주소에 set 이 있으면 그 시험지를 골라 둔다. 고르면 그 시험지의 과목 · 이미 있는 번호를 받는다
 *  - 2. 엑셀 업로드 — 끌어 놓거나 눌러서 .xlsx 를 고른다(a-upload-dragger). 첫 시트를 읽어 첫 줄 제목(번호 · 과목 · 유형 · 문제 · 보기1 ~ 5 · 정답 · 해설)으로 칸을 찾는다
 *    - 문제 · 보기는 태그가 없으면 글자 그대로(줄바꿈은 줄바꿈), <pre> · <table> 같은 태그가 있으면 그대로 넣고 <pre> 밖의 줄바꿈만 줄바꿈으로 바꾼다
 *    - 유형이 비면 보기1 이 있으면 객관식, 없으면 주관식. 객관식 정답은 쉼표로 나눈 번호, 주관식 인정 답안은 || 로 나눈다
 *  - 3. 확인 — 읽은 줄 목록(a-table : 엑셀 줄 · 번호 · 과목 · 유형 · 문제 · 정답 · 확인). 줄마다 서버와 같은 기준으로 미리 확인해 잘못된 점을 붉게 적고,
 *    이미 있는 번호는 「바뀜」 으로 알린다. 잘못된 줄이 있으면 등록 단추를 잠근다
 *  - 「N문항 등록」 — 「등록하시겠습니까?」(바뀌는 번호 수 안내)를 물은 뒤 보낸다. 서버가 다시 확인하고 하나라도 잘못되면 아무것도 넣지 않고 사유를 띄운다.
 *    저장되면 「저장되었습니다.」 와 그 시험지 문항 화면 링크를 보인다
 * @author ky
 */

definePageMeta({ layout : 'admin' });

const route = useRoute();
const [ modal, ContextHolder ] = Modal.useModal();

const HEADS = [ '번호', '과목', '유형', '문제', '보기1', '보기2', '보기3', '보기4', '보기5', '정답', '해설' ];
const TAG = /<\/?(pre|table|thead|tbody|tr|th|td|br|b|strong|i|em|u|sub|sup|code|p|span|img)\b/i;

const sets = ref<AdminSetType[]>([]);
const setId = ref<string | undefined>(typeof route.query.set === 'string' ? route.query.set : undefined);
const existing = ref<number[]>([]);
const rows = ref<AdminBulkRowType[]>([]);
const fileName = ref<string>('');
const reading = ref<boolean>(false);
const sending = ref<boolean>(false);
const doneCount = ref<number>(0);

const current = computed<AdminSetType | undefined>(() => sets.value.find(one => one.id === setId.value));
const setOptions = computed(() => sets.value.map(one => ({ value : one.id, label : `${one.title} (${one.kind === 'written' ? '필기' : '실기'} · 문항 ${one.count})` })));
const errorCount = computed<number>(() => rows.value.filter(one => one.error).length);
const replaceCount = computed<number>(() => rows.value.filter(one => one.no !== null && existing.value.includes(one.no)).length);

const columns = [
    { title : '엑셀 줄', key : 'line', width : 80, align : 'center' as const },
    { title : '번호', key : 'no', width : 70, align : 'center' as const },
    { title : '과목', key : 'subject', width : 150, responsive : [ 'md' as const ] },
    { title : '유형', key : 'qtype', width : 80, align : 'center' as const, responsive : [ 'lg' as const ] },
    { title : '문제', key : 'body' },
    { title : '정답', key : 'answer', width : 130, align : 'center' as const },
    { title : '확인', key : 'error', width : 240 },
];

const escapeHtml = (text : string) : string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const toHtml = (text : string) : string => {
    if (!text.trim()) return '';
    if (!TAG.test(text)) return escapeHtml(text.trim()).replace(/\r?\n/g, '<br>');

    return text.trim().split(/(<pre>[\s\S]*?<\/pre>)/g).map(part => (part.startsWith('<pre>') ? part : part.replace(/\r?\n/g, '<br>'))).join('');
};

const plain = (html : string) : string => html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

const cellText = (value : unknown) : string => {
    if (value === null || value === undefined) return '';
    if (value instanceof Date) return value.toISOString().slice(0, 10);

    return String(value);
};

const check = (row : AdminBulkRowType, subjects : string[], seen : Map<number, number>) : string => {
    if (row.no === null || !Number.isInteger(row.no) || row.no < 1 || row.no > 500) return '번호는 1 ~ 500 사이 숫자로 입력해 주세요.';
    if (seen.get(row.no)! > 1) return `${row.no}번이 파일에 두 번 이상 들어 있습니다.`;
    if (!subjects.includes(row.subject)) return `과목은 ${subjects.join(' · ')} 가운데 하나로 입력해 주세요.`;
    if (!row.body) return '문제를 입력해 주세요.';

    if (row.qtype === 'choice') {
        if (row.choices.length < 2 || row.choices.length > 5) return '보기는 2 ~ 5개 입력해 주세요.';
        if (row.choices.some(one => !one)) return '비어 있는 보기가 있습니다.';
        if (!row.answer.length || row.answer.some(one => one > row.choices.length)) return `정답은 1 ~ ${row.choices.length} 가운데 번호로 입력해 주세요.`;
    } else if (!row.answerText.length || row.answerText.length > 10) {
        return '인정 답안을 1 ~ 10개 입력해 주세요.';
    }

    if (row.explanation.length > 5000) return '해설은 5,000자까지 입력할 수 있습니다.';

    return '';
};

const recheck = () => {
    const subjects = current.value?.subjects ?? [];
    const seen = new Map<number, number>();

    for (const row of rows.value) if (row.no !== null) seen.set(row.no, (seen.get(row.no) ?? 0) + 1);
    for (const row of rows.value) row.error = check(row, subjects, seen);
};

const parse = (data : unknown[][]) : AdminBulkRowType[] => {
    const headIndex = data.findIndex(row => row.some(cell => cellText(cell).trim() === '번호') && row.some(cell => cellText(cell).trim() === '문제'));

    if (headIndex < 0) throw new Error('첫 줄에 「번호」 · 「문제」 제목이 있는 양식인지 확인해 주세요.');

    const head = data[headIndex]!.map(cell => cellText(cell).replace(/\s+/g, ''));
    const at = Object.fromEntries(HEADS.map(name => [ name, head.indexOf(name) ]));
    const get = (row : unknown[], name : string) : string => (at[name]! >= 0 ? cellText(row[at[name]!]) : '');
    const fallback = current.value?.kind === 'practical' ? 'short' : 'choice';

    return data.slice(headIndex + 1)
        .map((row, offset) => ({ row, line : headIndex + offset + 2 }))
        .filter(({ row }) => row.some(cell => cellText(cell).trim()))
        .map(({ row, line }) : AdminBulkRowType => {
            const choices = [ 1, 2, 3, 4, 5 ].map(no => toHtml(get(row, `보기${no}`)));

            while (choices.length && !choices[choices.length - 1]) choices.pop();

            const typeText = get(row, '유형').trim();
            const qtype = typeText === '객관식' ? 'choice' : typeText === '주관식' ? 'short' : typeText ? fallback : (choices.length ? 'choice' : 'short');
            const answerCell = get(row, '정답');
            const noText = get(row, '번호').trim();

            return {
                line,
                no : noText && /^\d+$/.test(noText) ? Number(noText) : null,
                subject : get(row, '과목').trim(),
                qtype,
                body : toHtml(get(row, '문제')),
                choices : qtype === 'choice' ? choices : [],
                answer : qtype === 'choice' ? [ ...new Set(answerCell.split(/[,\s·]+/).map(Number).filter(one => Number.isInteger(one) && one >= 1)) ].sort((a, b) => a - b) : [],
                answerText : qtype === 'short' ? answerCell.split('||').map(one => one.trim()).filter(Boolean) : [],
                explanation : get(row, '해설').trim(),
                error : '',
            };
        });
};

const onFile = async (file : File) => {
    if (!setId.value) {
        message.warning('시험지를 먼저 선택해 주세요.');

        return false;
    }

    if (!/\.xlsx$/i.test(file.name)) {
        message.warning('.xlsx 엑셀 파일만 업로드할 수 있습니다.');

        return false;
    }

    reading.value = true;
    doneCount.value = 0;

    try {
        const { readSheet } = await import('read-excel-file/universal-single-thread');
        const data = await readSheet(file);
        const list = parse(data as unknown[][]);

        if (!list.length) throw new Error('읽을 문항이 없습니다. 예시 줄 아래에 문항을 입력했는지 확인해 주세요.');
        if (list.length > 500) throw new Error('한 번에 500문항까지 등록할 수 있습니다.');

        rows.value = list;
        fileName.value = file.name;
        recheck();
    } catch (error) {
        rows.value = [];
        fileName.value = '';
        message.error((error as Error).message && /[가-힣]/.test((error as Error).message) ? (error as Error).message : '엑셀 파일을 읽지 못했습니다. 양식을 확인해 주세요.');
    } finally {
        reading.value = false;
    }

    return false;
};

const loadSet = async () => {
    existing.value = [];

    if (!setId.value) return;

    const res = await useApi().get<{ questions : AdminQuestionType[] }>(`/admin/set/${setId.value}`);
    existing.value = res.questions.map(one => one.no);
    recheck();
};

const onSend = () => {
    if (!setId.value || !rows.value.length || errorCount.value) return;

    modal.confirm({
        title : `${rows.value.length}문항을 등록하시겠습니까?`,
        content : replaceCount.value ? `이미 있는 번호 ${replaceCount.value}개는 새 내용으로 바뀝니다.` : `「${current.value?.title}」 에 등록합니다.`,
        okText : '등록',
        cancelText : '취소',
        onOk : async () => {
            sending.value = true;

            try {
                const res = await useApi().post<{ count : number }>('/admin/question/bulk', {
                    setId : setId.value,
                    rows : rows.value.map(({ line, error, ...row }) => row),
                });
                doneCount.value = res.count;
                rows.value = [];
                fileName.value = '';
                message.success('저장되었습니다.');
                sets.value = (await useApi().get<{ list : AdminSetType[] }>('/admin/set/list')).list;
                await loadSet();
            } catch {
                return;
            } finally {
                sending.value = false;
            }
        },
    });
};

watch(setId, () => {
    doneCount.value = 0;
    loadSet();
});

onMounted(async () => {
    sets.value = (await useApi().get<{ list : AdminSetType[] }>('/admin/set/list')).list;
    if (setId.value && !current.value) setId.value = undefined;
    await loadSet();
});
</script>

<template>
    <div class="testing-admin-bulk-wrap">
        <AdminCommonPagehead eyebrow="Bulk Upload" title="문항 일괄 등록" desc="엑셀 양식에 문항을 입력해 업로드하면 한 시험지에 한 번에 등록합니다. 한 번에 500문항까지 등록할 수 있습니다.">
            <a :href="template" download="문항_일괄등록_양식.xlsx" class="testing-user-common-pill-button testing-user-common-pill-button-white">
                <UserCommonIcon name="download" :size="17" />
                양식 다운로드
            </a>
        </AdminCommonPagehead>

        <a-row :gutter="[ 20, 20 ]">
            <a-col :xs="24" :lg="10">
                <div class="testing-admin-card-box testing-admin-bulk-step-box">
                    <h3 class="testing-admin-bulk-step-title"><i>1</i>시험지 선택</h3>
                    <a-select
                        v-model:value="setId"
                        :options="setOptions"
                        show-search
                        option-filter-prop="label"
                        placeholder="문항을 등록할 시험지 선택"
                        style="width: 100%"
                        size="large"
                    />
                    <div v-if="current" class="testing-admin-bulk-set-box">
                        <p class="testing-admin-bulk-set-text">과목 · {{ current.subjects.join(' · ') }}</p>
                        <p class="testing-admin-bulk-set-text">지금 문항 {{ current.count }}개{{ existing.length ? ` (마지막 번호 ${Math.max(...existing)})` : '' }}</p>
                        <NuxtLink :to="`/admin/set/${current.id}`" class="testing-admin-bulk-set-link">
                            이 시험지 문항 보기
                            <UserCommonIcon name="right" :size="15" :stroke="2.4" />
                        </NuxtLink>
                    </div>
                </div>
            </a-col>
            <a-col :xs="24" :lg="14">
                <div class="testing-admin-card-box testing-admin-bulk-step-box">
                    <h3 class="testing-admin-bulk-step-title"><i>2</i>엑셀 업로드</h3>
                    <a-upload-dragger :show-upload-list="false" accept=".xlsx" :before-upload="onFile" :disabled="reading || !setId">
                        <div class="testing-admin-bulk-drop-box">
                            <UserCommonIcon name="upload" :size="30" :stroke="1.8" />
                            <p class="testing-admin-bulk-drop-title">{{ fileName || '엑셀 파일을 끌어 놓거나 눌러서 선택하세요' }}</p>
                            <p class="testing-admin-bulk-drop-desc">{{ setId ? '.xlsx · 첫 번째 시트만 읽습니다' : '먼저 시험지를 선택해 주세요' }}</p>
                        </div>
                    </a-upload-dragger>
                </div>
            </a-col>
        </a-row>

        <a-alert
            v-if="doneCount"
            type="success"
            show-icon
            class="margin-top-20"
            :message="`${doneCount}문항이 저장되었습니다.`"
        >
            <template #description>
                <NuxtLink :to="`/admin/set/${setId}`">시험지 문항 화면에서 확인하기</NuxtLink>
            </template>
        </a-alert>

        <div v-if="rows.length" class="testing-admin-card-box margin-top-20">
            <div class="testing-admin-bulk-result-head-box">
                <h3 class="testing-admin-bulk-step-title"><i>3</i>확인</h3>
                <span class="testing-admin-bulk-result-count">
                    읽은 문항 <b>{{ rows.length }}</b>
                    <template v-if="replaceCount"> · 바뀌는 번호 <b>{{ replaceCount }}</b></template>
                    · 잘못된 줄 <b :class="{ 'testing-admin-bulk-result-error' : errorCount }">{{ errorCount }}</b>
                </span>
                <button type="button" class="testing-user-common-pill-button testing-user-common-pill-button-main" :disabled="!!errorCount || sending" @click="onSend">
                    {{ rows.length }}문항 등록
                </button>
            </div>
            <a-alert v-if="errorCount" type="error" show-icon :message="`잘못된 줄 ${errorCount}개를 엑셀에서 고친 뒤 다시 업로드해 주세요.`" class="margin-bottom-20" />

            <a-table :columns="columns" :data-source="rows" row-key="line" :pagination="{ pageSize : 50, hideOnSinglePage : true, showSizeChanger : false }" :scroll="{ x : 760 }">
                <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'line'">{{ record.line }}</template>
                    <template v-else-if="column.key === 'no'">
                        <b>{{ record.no ?? '-' }}</b>
                    </template>
                    <template v-else-if="column.key === 'subject'">{{ record.subject || '-' }}</template>
                    <template v-else-if="column.key === 'qtype'">{{ record.qtype === 'choice' ? '객관식' : '주관식' }}</template>
                    <template v-else-if="column.key === 'body'">
                        <span class="testing-admin-table-question">{{ plain(record.body) || '-' }}</span>
                    </template>
                    <template v-else-if="column.key === 'answer'">
                        <span class="testing-admin-table-answer">{{ record.qtype === 'choice' ? record.answer.map((one : number) => `${one}번`).join(' · ') : record.answerText.join(' / ') }}</span>
                    </template>
                    <template v-else-if="column.key === 'error'">
                        <span v-if="record.error" class="testing-admin-bulk-result-error">{{ record.error }}</span>
                        <a-tag v-else-if="record.no !== null && existing.includes(record.no)" color="orange">바뀜</a-tag>
                        <a-tag v-else color="green">새 문항</a-tag>
                    </template>
                </template>
            </a-table>
        </div>

        <ContextHolder />
    </div>
</template>
