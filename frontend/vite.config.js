import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const envDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, envDir, 'VITE_');
  if (command === 'build') {
    const apiUrl = env.VITE_API_URL?.trim();
    if (!apiUrl) {
      throw new Error('VITE_API_URL es obligatorio para compilar el frontend para producción');
    }

    let parsedApiUrl;
    try {
      parsedApiUrl = new URL(apiUrl);
    } catch {
      throw new Error('VITE_API_URL debe ser una URL absoluta válida');
    }

    const hostname = parsedApiUrl.hostname.toLowerCase();
    const apiPath = parsedApiUrl.pathname.replace(/\/+$/, '');
    const isLocalHost = ['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'].includes(hostname);
    const isPlaceholderHost = hostname.startsWith('your-')
      || hostname.includes('example')
      || (hostname.startsWith('staging-api.') && hostname.endsWith('.strategycom.com'));
    if (
      parsedApiUrl.protocol !== 'https:'
      || isLocalHost
      || isPlaceholderHost
      || parsedApiUrl.username
      || parsedApiUrl.password
      || parsedApiUrl.search
      || parsedApiUrl.hash
      || !apiPath.endsWith('/api')
    ) {
      throw new Error('VITE_API_URL debe apuntar por HTTPS al endpoint real del backend e incluir /api');
    }
  }

  return {
    plugins: [react()],
    server: {
      port: 3000
    }
  };
});
