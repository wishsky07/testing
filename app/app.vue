<script setup lang="ts">
import koKR from 'ant-design-vue/es/locale/ko_KR'
import { antTheme } from '~/theme/ant-theme'

/**
 * 앱 진입점
 * @description
 *  - 화면 전체를 ant 설정으로 감싼다. 한국어 표기 · 테마 · 기본 크기를 여기서 한 번만 정한다
 *  - component-size 를 middle 로 두면 단추 · 입력칸 · 선택칸 등 크기를 따르는 컴포넌트가
 *    모두 중간 크기로 나온다. 개별 화면에서 size 를 직접 준 곳만 그 값을 쓴다
 * @author ky
 */
</script>

<template>
  <div>
    <a-config-provider :locale="koKR" :theme="antTheme" component-size="middle">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </a-config-provider>
  </div>
</template>
