import type { ThemeConfig } from 'ant-design-vue/es/config-provider/context';
import type { MenuToken } from 'ant-design-vue/es/menu/style';

/**
 * ant-design-vue 전역 테마
 * @description
 *  - 색상·크기는 되도록 여기 토큰으로 맞춘다 (ant 런타임 CSS 가 SCSS 레이어를 이기기 때문)
 *  - antTheme 은 앱 전체에 깔리는 기본값이다. 주색은 남색 계열 #1C4A94(단추 그라데이션 #1C4A94 → #0B2C66 의 밝은 쪽), 글꼴 Pretendard
 *    입력란 · 선택 · 탭 등 ant 부품이 이 색을 따른다. 바탕 · 줄 · 표 머리 색은 SCSS 변수(_varibles.scss)와 맞춘다
 *  - adminTheme 은 문제 관리 화면을 감싸는 config-provider 에 덧씌운다(큰 입력란 48 · 모서리 10). 적지 않은 값은 antTheme 을 그대로 따른다
 * @author ky
 */
export const antTheme: ThemeConfig = {
    token : {
        colorPrimary : '#1C4A94',
        colorLink : '#2D63C8',
        colorText : '#222222',
        colorTextSecondary : '#555555',
        colorBorder : '#CCD6E4',
        colorBorderSecondary : '#E1E8F2',
        fontSizeHeading2 : 20,
        fontSizeHeading5 : 23,
        fontSizeHeading4 : 30,
        controlHeightLG : 57,
        fontFamily : 'Pretendard, sans-serif',
        borderRadius : 8,
        colorBgLayout : '#F7F9FC',
    },

    components : {
        Menu: {
            menuItemHeight: 37,
        } as Partial<MenuToken>,
        Checkbox : {
            controlInteractiveSize : 20,
        },
        Spin: { colorPrimary: '#1C4A94' },

        Layout : {
            colorBgHeader : '#ffffff',
            colorBgBody : '#f4f6fb',
            colorBgTrigger : '#151b2e',
            controlHeight : 36,
            controlHeightLG : 24,
        },

        Card : {
            borderRadiusLG : 12,
            paddingLG : 20,
            padding : 16,
            boxShadow : '0 1px 2px rgba(16, 24, 40, 0.04), 0 6px 18px rgba(16, 24, 40, 0.05)',
        },

        Descriptions : {
            paddingXS : 12,
        },

        Table : {
            tableHeaderBg : '#E7EDF6',
            tableBorderColor : '#E9EEF5',
            tableRowHoverBg : '#F7F9FC',
            tablePaddingVertical : 12,
            tablePaddingHorizontal : 12,
        },
    },
}

export const adminTheme: ThemeConfig = {
    token : {
        controlHeightLG : 48,
        borderRadius : 10,
    },
}
