import { createApp as Silian_createApp } from 'vue';
import Silian_PrimeVue from 'primevue/config';
import Silian_Aura from '@primeuix/themes/aura';
import Silian_App from './App.vue';
import 'primeicons/primeicons.css'
import './style.css'
import { ToastService as Silian_ToastService } from 'primevue';

const Silian_app = Silian_createApp(Silian_App);
Silian_app.use(Silian_PrimeVue, {
    theme: {
        preset: Silian_Aura
    }
});
Silian_app.use(Silian_ToastService)
Silian_app.mount("#app")
