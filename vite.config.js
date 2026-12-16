import path from 'path';
import { loadEnv, defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';


// ----------------------------------------------------------------------

const PORT = 3030;

const env = loadEnv('all', process.cwd());

export default defineConfig({
  base: env.VITE_BASE_PATH || '/',
  plugins: [
    react(),

  ],
  resolve: {
    alias: [
      {
        find: /^~(.+)/,
        replacement: path.join(process.cwd(), 'node_modules/$1'),
      },
      {
        find: /^src(.+)/,
        replacement: path.join(process.cwd(), 'src/$1'),
      },
    ],
  },
  server: { port: PORT, host: '127.0.0.1' },
  preview: { port: PORT, host: '127.0.0.1' },
});
