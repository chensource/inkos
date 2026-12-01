import { useEffect, useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { InkosLogo } from "../components/InkosLogo";
import { useTheme } from "../hooks/use-theme";
import { tr } from "../lib/app-language";
import { signInWithToken } from "../lib/studio-auth";

// 登录页在项目配置加载之前渲染，用不了 t()（它依赖项目语言），
// 所以文案和启动错误屏一样用 tr() 双语直出。
export function Login({ onAuthenticated }: { readonly onAuthenticated: () => void }) {
  const { theme } = useTheme();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const submit = () => {
    if (submitting) return;
    setSubmitting(true);
    const ok = signInWithToken(token);
    setSubmitting(false);
    if (!ok) {
      setError(tr("token 不正确，请重新输入。", "Incorrect token. Please try again."));
      return;
    }
    setError(null);
    onAuthenticated();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 font-sans">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="w-full max-w-sm"
      >
        <div className="mb-10 flex flex-col items-center text-center">
          <InkosLogo className="mb-4 h-14 w-14" />
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-4xl italic text-primary">Ink</span>
            <span className="text-3xl font-semibold tracking-tight text-foreground">OS</span>
          </div>
          <div className="mt-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">Studio</div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-card/60 p-7 shadow-sm">
          <div>
            <h1 className="text-base font-semibold text-foreground">
              {tr("输入访问 token", "Enter access token")}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              {tr("该工作台已启用访问口令，验证后才能进入。", "This studio requires an access token.")}
            </p>
          </div>

          <label className="block">
            <span className="sr-only">{tr("访问 token", "Access token")}</span>
            <div className="relative">
              <Lock
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                // 自动聚焦：登录是进入工作台前的唯一动作，少一次点击。
                autoFocus
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={token}
                onChange={(event) => {
                  setToken(event.target.value);
                  if (error) setError(null);
                }}
                placeholder={tr("粘贴或输入 token", "Paste or type the token")}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "studio-login-error" : undefined}
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground outline-none transition-colors focus:border-primary/60"
              />
            </div>
          </label>

          {error && (
            <p id="studio-login-error" role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!token.trim() || submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <span>{tr("进入工作台", "Enter Studio")}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {tr("访问口令由 INKOS_STUDIO_TOKEN 配置", "Access token is configured by INKOS_STUDIO_TOKEN")}
        </p>
      </form>
    </div>
  );
}
