/**
 * 데이터 통신
 * @description
 *  - 화면과 스토어에서 서버를 부를 때 쓰는 자리다
 *  - 지침대로 조회는 get, 그 밖의 모든 처리는 post 만 쓴다. 삭제도 post 로 부른다
 *  - 주소는 /api/v1 뒤에 붙는 부분만 넘긴다
 *  - 응답에서 필요한 값만 꺼내 돌려주므로 쓰는 쪽에서 data 를 다시 벗기지 않아도 된다
 *  - quiet 을 켜면 실패해도 안내 문구를 띄우지 않는다. 몇 초마다 되풀이하는 요청에 쓴다
 * @author ky
 */
export const useApi = () => {
    const { $axios } = useNuxtApp();

    return {
        /** 조회 */
        get : async <T>(url : string, params? : Record<string, unknown>, quiet = false) : Promise<T> =>
            (await $axios.get<T>(url, { params, quiet })).data,

        /** 등록 · 수정 · 삭제 */
        post : async <T>(url : string, body? : unknown, quiet = false) : Promise<T> =>
            (await $axios.post<T>(url, body, { quiet })).data,
    };
};
