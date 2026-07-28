import { clearRecords, getRecords, PickRecord, toggleFavorite } from "../../utils/storage"

Page({
  data: { records: [] as PickRecord[], favoritesOnly: false },
  onShow() { this.loadRecords() },
  loadRecords() {
    const all = getRecords()
    this.setData({ records: this.data.favoritesOnly ? all.filter((item) => item.favorite) : all })
  },
  toggleFilter() {
    this.setData({ favoritesOnly: !this.data.favoritesOnly })
    this.loadRecords()
  },
  favorite(event: WechatMiniprogram.TouchEvent) {
    toggleFavorite(event.currentTarget.dataset.id as string)
    this.loadRecords()
  },
  clearAll() {
    wx.showModal({
      title: "清空生成记录？",
      content: "此操作无法恢复。",
      confirmColor: "#C8322B",
      success: (result) => { if (result.confirm) { clearRecords(); this.loadRecords() } }
    })
  }
})
