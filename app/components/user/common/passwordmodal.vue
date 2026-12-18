<script setup lang="ts">
import { message } from 'ant-design-vue';

/**
 * 비밀번호 변경 창
 * @description
 *  - 메뉴 서랍의 「비밀번호 변경」 이 연다. 지금 비밀번호 · 새 비밀번호(8 ~ 64자) · 새 비밀번호 확인 세 입력란이 있다
 *  - 새 비밀번호 두 칸이 다르면 저장하지 않고 알린다. 저장되면 「저장되었습니다.」 를 띄우고 창을 닫는다(로그인 상태는 그대로)
 *  - 창을 열 때마다 입력란을 비운다
 * @author ky
 */

const open = defineModel<boolean>('open', { required : true });

const form = reactive({ current : '', next : '', confirm : '' });
const saving = ref<boolean>(false);

watch(open, value => {
    if (value) Object.assign(form, { current : '', next : '', confirm : '' });
});

const onSave = async () => {
    if (!form.current || !form.next) return message.warning('비밀번호를 입력해 주세요.');
    if (form.next.length < 8) return message.warning('새 비밀번호는 8자 이상 입력해 주세요.');
    if (form.next !== form.confirm) return message.warning('새 비밀번호가 서로 다릅니다.');

    saving.value = true;

    try {
        await useApi().post('/auth/password', { current : form.current, next : form.next });
        message.success('저장되었습니다.');
        open.value = false;
    } catch {
        return;
    } finally {
        saving.value = false;
    }
};
</script>

<template>
    <a-modal v-model:open="open" title="비밀번호 변경" ok-text="저장" cancel-text="취소" :confirm-loading="saving" @ok="onSave">
        <div class="testing-user-password-box">
            <a-form layout="vertical">
                <a-form-item label="지금 비밀번호">
                    <a-input-password v-model:value="form.current" size="large" autocomplete="current-password" />
                </a-form-item>
                <a-form-item label="새 비밀번호 (8자 이상)">
                    <a-input-password v-model:value="form.next" size="large" autocomplete="new-password" />
                </a-form-item>
                <a-form-item label="새 비밀번호 확인">
                    <a-input-password v-model:value="form.confirm" size="large" autocomplete="new-password" @press-enter="onSave" />
                </a-form-item>
            </a-form>
        </div>
    </a-modal>
</template>
