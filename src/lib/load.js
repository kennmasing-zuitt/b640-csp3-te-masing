import { onMounted, reactive } from "vue";
import { errorText } from "./products.js";

export function useLoad(initial, load, fallback) {
    const state = reactive({ data: initial, loading: true, error: "" });

    onMounted(async () => {
        try {
            state.data = await load();
        } catch (err) {
            state.error = errorText(err, fallback);
        } finally {
            state.loading = false;
        }
    });

    return state;
}
