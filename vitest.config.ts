import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // 其他工作階段的 worktree 放在 .claude 底下，不要一起跑它們的測試
  test: { exclude: [...configDefaults.exclude, ".claude/**"] },
});
