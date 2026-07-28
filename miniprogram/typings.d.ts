declare namespace WechatMiniprogram {
  interface TouchEvent {
    currentTarget: { dataset: Record<string, unknown> }
  }
}

declare const wx: {
  getStorageSync(key: string): unknown
  setStorageSync(key: string, value: unknown): void
  removeStorageSync(key: string): void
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
