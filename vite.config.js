import { defineConfig } from 'vite';
export default defineConfig({ ssr: { noExternal: ['gsap', 'lenis', 'lucide-react'] } });
