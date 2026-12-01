// Studio 前端访问门禁：Studio 没有服务端账号体系，这里用一条共享 token 挡住界面入口。
// 只保护 UI，不校验 /api —— 直接调接口仍可绕过，这是当前产品选择的强度。
// token 通过构建期 define 注入（见 vite.config.ts 的 __INKOS_STUDIO_TOKEN__），
// 未配置时回落到 inkos，避免本地开发还要先设环境变量才能打开页面。

export const STUDIO_TOKEN_STORAGE_KEY = "inkos.studio.token";
const DEFAULT_TOKEN = "inkos";

// vite define 注入的构建期常量（声明在 src/env.d.ts）；纯 Node 下不存在，用 typeof 兜底。
export interface StudioTokenStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function resolveExpectedToken(injected?: string | null): string {
  const trimmed = typeof injected === "string" ? injected.trim() : "";
  return trimmed || DEFAULT_TOKEN;
}

export const STUDIO_ACCESS_TOKEN: string = resolveExpectedToken(
  // 用 import.meta.env（vite 在 dev/build 都会注入）；纯 Node 下 env 可能不存在。
  import.meta.env?.INKOS_STUDIO_TOKEN,
);

export function readStoredStudioToken(
  storage: Pick<StudioTokenStorage, "getItem"> | null | undefined,
): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(STUDIO_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function isStudioTokenValid(token: string | null | undefined): boolean {
  if (typeof token !== "string") return false;
  const trimmed = token.trim();
  return trimmed.length > 0 && trimmed === STUDIO_ACCESS_TOKEN;
}

function getBrowserStorage(): StudioTokenStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isStudioAuthenticated(storage: StudioTokenStorage | null = getBrowserStorage()): boolean {
  return isStudioTokenValid(readStoredStudioToken(storage));
}

export function signInWithToken(raw: string, storage: StudioTokenStorage | null = getBrowserStorage()): boolean {
  if (!isStudioTokenValid(raw)) return false;
  try {
    storage?.setItem(STUDIO_TOKEN_STORAGE_KEY, raw.trim());
  } catch {
    // 存不进 localStorage 也放行本次会话，避免隐私模式下无法进入界面。
  }
  return true;
}

export function signOutStudio(storage: StudioTokenStorage | null = getBrowserStorage()): void {
  try {
    storage?.removeItem(STUDIO_TOKEN_STORAGE_KEY);
  } catch {
    // 清理失败不影响回到登录页。
  }
}
