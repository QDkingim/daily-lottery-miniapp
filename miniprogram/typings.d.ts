declare namespace WechatMiniprogram {
  interface TouchEvent {
    currentTarget: { dataset: Record<string, unknown> }
  }
}

declare const wx: {
  cloud: {
    init(options: { traceUser: boolean }): void
    callFunction(options: { name: string; data?: Record<string, unknown> }): Promise<{ result: unknown }>
  }
  getStorageSync(key: string): unknown
  setStorageSync(key: string, value: unknown): void
  removeStorageSync(key: string): void
  setClipboardData(options: { data: string; success?(): void; fail?(): void }): void
  showToast(options: { title: string; icon: string }): void
  showModal(options: {
    title: string
    content: string
    confirmColor: string
    success(result: { confirm: boolean }): void
  }): void
}

declare function App(options: Record<string, unknown>): void
declare function Page(options: Record<string, unknown>): void
declare function Component(options: Record<string, unknown>): void
declare function require(path: string): unknown
