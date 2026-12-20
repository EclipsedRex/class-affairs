import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// 开发模式下前端运行在 127.0.0.1:5173，通过绝对地址请求 127.0.0.1:3000 的后端，
// 由此真实触发跨域与 CORS 预检（后端白名单见 backend/.env.example 的 ALLOWED_ORIGINS）。
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
