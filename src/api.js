import axios from "axios";

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

const unwrap = ({ data }) => data;
export const get = (url) => api.get(url).then(unwrap);
export const post = (url, body) => api.post(url, body).then(unwrap);
export const patch = (url, body) => api.patch(url, body).then(unwrap);
export const put = (url, body) => api.put(url, body).then(unwrap);
