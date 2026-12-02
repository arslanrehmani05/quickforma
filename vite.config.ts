import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Shell-spawning and built-site tests exceed the 5s default when CI runners or dev machines are busy.
  test: { testTimeout: 30000, hookTimeout: 30000 },
});
