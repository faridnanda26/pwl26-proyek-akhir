import { createApp } from 'vue';
import './style.css';
import App from './App.vue';
import router from './router/index.js';
import { aturSaatSesiHabis, aturSaatTokenDiperbarui } from './api.js';
import { logout, sinkronToken } from './auth.js';

aturSaatTokenDiperbarui((tokenBaru) => {
    sinkronToken(tokenBaru);
});

aturSaatSesiHabis(() => {
    logout();
    router.push('/login');
});

createApp(App).use(router).mount('#app');
