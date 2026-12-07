import axios from "axios";
import { DOCORA_API_URL, USE_MOCK_API } from "@env";
import { getAuthToken } from "../storage/AuthStorage";


const axiosInstance  = axios.create({
    baseURL: DOCORA_API_URL,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        // "Authorization": `Bearer ${getAuthToken()}`,
        // "Authorization" : `Bearer `,
    },
})

axiosInstance.interceptors.request.use(async (config) => {
    const token = await getAuthToken(); // Replace with authentication logic
    
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    // console.log("++++++++++++++++++++++++++++++++++++++++++++++");
    // console.log("📡 Request URL:", config.baseURL + config.url);
    // console.log("📡 Request Headers:", config.headers);
    // console.log("📡 Request Body:", config.data);
    // console.log("++++++++++++++++++++++++++++++++++++++++++++++");
    
    return config;
})

// Dev builds can run against api/mockApi.js instead of the backend; release builds never do.
export const isMockApi = __DEV__ && USE_MOCK_API === "true";
if (isMockApi) axiosInstance.defaults.adapter = require("./mockApi").default;

export default axiosInstance