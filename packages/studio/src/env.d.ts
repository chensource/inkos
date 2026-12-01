// Vite 注入的环境变量类型：vite.config.ts 的 envPrefix 里加了 INKOS_STUDIO_ 前缀，
// 所以构建/开发时 INKOS_STUDIO_TOKEN 会出现在 import.meta.env 上（前端访问门禁用）。
interface ImportMetaEnv {
  readonly INKOS_STUDIO_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
