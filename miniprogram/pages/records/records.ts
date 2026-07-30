import { clearRecords, getRecords, PickRecord, toggleFavorite } from "../../utils/storage"

interface PickRecordGroup {
  id: string
  lotteryName: string
  modeName: string
  createdAt: string
  picks: PickRecord[]
}

Page({
  data: { records: [] as PickRecordGroup[], favoritesOnly: false },
  onShow() { this.loadRecords() },
  loadRecords() {
    const all = getRecords()
    const visible = this.data.favoritesOnly ? all.filter((item) => item.favorite) : all
    const groups: PickRecordGroup[] = []
    const groupMap: Record<string, PickRecordGroup> = {}

    visible.forEach((record) => {
      const groupId = record.batchId || record.id
      let group = groupMap[groupId]
      if (!group) {
        group = {
          id: groupId,
          lotteryName: record.lotteryName,
          modeName: record.modeName,
          createdAt: record.createdAt,
          picks: []
        }
        groupMap[groupId] = group
        groups.push(group)
      }
      group.picks.push(record)
      group.modeName = Array.from(new Set(group.picks.map((pick) => `${pick.playName ? `${pick.playName} · ` : ""}${pick.modeName}`))).join(" / ")
    })

    this.setData({ records: groups })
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
