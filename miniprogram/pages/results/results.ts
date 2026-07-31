import { DrawResult, fetchDraws } from "../../utils/draws"

Page({
  data: {
    draws: [] as DrawResult[],
    loading: true,
    error: "",
    updatedAt: ""
  },

  onLoad() { this.loadDraws() },

  async loadDraws(refresh = false) {
    this.setData({ loading: true, error: "" })
    try {
      const result = await fetchDraws(refresh)
      const draws = [result.ssq[0], result.dlt[0], result.pl3[0], result.pl5[0]].filter(Boolean)
      const now = new Date()
      this.setData({
        draws,
        loading: false,
        updatedAt: `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
      })
    } catch (error) {
      this.setData({ loading: false, error: error instanceof Error ? error.message : "开奖数据加载失败" })
    }
  },

  refresh() { this.loadDraws(true) }
})
