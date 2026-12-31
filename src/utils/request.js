import axios from 'axios';

// 创建axios实例
const service = axios.create({
    baseURL: '/api', // 根据实际情况配置基础URL
    timeout: 10000, // 请求超时时间
    headers: {
        'Content-Type': 'application/json;charset=UTF-8'
    }
});

// 请求拦截器
service.interceptors.request.use(
    config => {
        // 在发送请求之前做些什么
        // 可以在这里添加token等
        // const token = localStorage.getItem('token');
        // if (token) {
        //   config.headers['Authorization'] = `Bearer ${token}`;
        // }
        
        // 标记是否为歌词请求
        config.headers['X-Request-Type'] = config.url && config.url.includes('/music/lyrics/') ? 'lyrics' : 'api';
        
        return config;
    },
    error => {
        // 对请求错误做些什么
        console.error('Request Error:', error);
        return Promise.reject(error);
    }
);

// 响应拦截器
service.interceptors.response.use(
    response => {
        // 对响应数据做点什么
        const res = response.data;
        
        // 判断是否为歌词请求（通过请求头标记）
        const isLyricsRequest = response.config.headers['X-Request-Type'] === 'lyrics';
        
        // 判断返回的是否是LRC歌词格式（字符串且以[开头）
        const isLRCFormat = typeof res === 'string' && /^\[/.test(res);
        
        // 判断是否为base64编码的歌词数据（参考：包含lyricsContent字段的base64数据）
        const isBase64Lyrics = typeof res === 'string' && /^[A-Za-z0-9+/]{50,}={0,2}$/.test(res);
        
        // 判断是否为歌词对象数据（包含特征字段：lyricsContent, language, version）
        const isLyricsObject = typeof res === 'object' && res !== null && 
                               (res.hasOwnProperty('lyricsContent') || 
                                res.hasOwnProperty('language') || 
                                res.hasOwnProperty('version'));
        
        // 如果是歌词请求/无code/LRC格式/base64歌词/歌词对象数据，直接返回
        if (isLyricsRequest || !res.hasOwnProperty('code') || isLRCFormat || isBase64Lyrics || isLyricsObject) {
            return res;
        }
        
        // 根据后端的code判断请求是否成功
        if (res.code === '0') {
            // 如果返回的code为'0'，表示成功，直接返回数据
            return res.result !== undefined ? res.result : res;
        } else {
            // 如果返回的code不是'0'，表示业务逻辑错误
            const errorMsg = res.message || '未知错误';
            console.error('Error:', errorMsg);
            return Promise.reject(new Error(errorMsg));
        }
    },
    error => {
        // 对响应错误做点什么
        console.error('Response Error:', error);

        let errorMessage = '请求失败';
        if (error.response) {
            // 服务器返回了错误状态码
            switch (error.response.status) {
                case 400:
                    errorMessage = '请求参数错误';
                    break;
                case 401:
                    errorMessage = '未授权，请重新登录';
                    // 可以在这里清除token并跳转到登录页
                    // localStorage.removeItem('token');
                    // router.push('/login');
                    break;
                case 403:
                    errorMessage = '拒绝访问';
                    break;
                case 404:
                    errorMessage = '请求的资源不存在';
                    break;
                case 500:
                    errorMessage = '服务器内部错误';
                    break;
                default:
                    errorMessage = `连接错误 ${error.response.status}`;
            }
        } else if (error.request) {
            // 请求已发出，但没有收到响应
            errorMessage = '网络连接失败，请检查网络';
        } else {
            // 发送请求时发生了某些事情，触发了错误
            errorMessage = error.message;
        }

        return Promise.reject(new Error(errorMessage));
    }
);

export default service;