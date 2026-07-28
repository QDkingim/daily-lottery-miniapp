import { buildWeights, fetchDraws } from "../../utils/draws"
import { formatNumber, generatePick, getTodayLottery, isDrawDay, LOTTERIES, LotteryType, NumberWeight, PickMode } from "../../utils/lottery"
import { addRecords, PickRecord, toggleFavorite } from "../../utils/storage"

const MODE_NAMES: Record<PickMode, string> = {
  random: "完全随机", hot: "热号优先", cold: "冷号优先", balanced: "冷热均衡"
}

Page({
  data: {
    lottery: "ssq" as LotteryType,
    lotteryName: "双色球",
    drawStatus: "",
    dateText: "",
    modes: [
      { key: "random", name: "完全随机" },
      { key: "hot", name: "热号优先" },
      { key: "cold", name: "冷号优先" },
      { key: "balanced", name: "冷热均衡" }
    ],
    mode: "random" as PickMode,
    countOptions: [1, 3, 5],
    pickCount: 1,
    picks: [] as PickRecord[],
    statsReady: false,
    statsStatus: "正在加载最近50期统计…"
  },

  weights: {} as Partial<Record<LotteryType, { front: NumberWeight[]; back: NumberWeight[] }>>,

  onLoad() {
    const now = new Date()
    const lottery = getTodayLottery(now)
    this.setData({
      lottery,
      lotteryName: LOTTERIES[lottery].name,
      drawStatus: isDrawDay(lottery, now) ? "今日开奖" : "可提前选号",
      dateText: `${now.getMonth() + 1}月${now.getDate()}日 星期${"日一二三四五六"[now.getDay()]}`
    })
    this.generate()
    this.loadStats()
  },

  async loadStats() {
    try {
      const draws = await fetchDraws()
      ;(["ssq", "dlt"] as LotteryType[]).forEach((lottery) => {
        const config = LOTTERIES[lottery]
        this.weights[lottery] = {
          front: buildWeights(draws[lottery], "front", config.frontMax),
          back: buildWeights(draws[lottery], "back", config.backMax)
        }
      })
      this.setData({ statsReady: true, statsStatus: "冷热分类基于最近50期真实开奖统计" })
    } catch (error) {
      this.setData({ statsReady: false, statsStatus: error instanceof Error ? error.message : "历史统计加载失败" })
    }
  },

  switchLottery(event: WechatMiniprogram.TouchEvent) {
    const lottery = event.currentTarget.dataset.lottery as LotteryType
    this.setData({ lottery, lotteryName: LOTTERIES[lottery].name, drawStatus: isDrawDay(lottery) ? "今日开奖" : "非开奖日" })
    this.generate()
  },

  selectMode(event: WechatMiniprogram.TouchEvent) {
    const mode = event.currentTarget.dataset.mode as PickMode
    if (mode !== "random" && !this.data.statsReady) {
      wx.showToast({ title: "历史统计尚未加载", icon: "none" })
      return
    }
    this.setData({ mode })
    this.generate()
  },

  selectCount(event: WechatMiniprogram.TouchEvent) {
    this.setData({ pickCount: Number(event.currentTarget.dataset.count) })
    this.generate()
  },

  generate() {
    const { lottery, lotteryName, mode, pickCount } = this.data
    const now = new Date()
    const picks: PickRecord[] = Array.from({ length: pickCount }, (_, index) => {
      const pick = generatePick(lottery, mode, this.weights[lottery])
      return {
        ...pick,
        id: `${now.getTime()}-${index}`,
        lottery,
        lotteryName,
        mode,
        modeName: MODE_NAMES[mode],
        createdAt: `${now.getMonth() + 1}/${now.getDate()} ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`,
        favorite: false,
        frontText: pick.front.map(formatNumber),
        backText: pick.back.map(formatNumber)
      }
    })
    addRecords(picks)
    this.setData({ picks })
  },

  favorite(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string
    const favorite = toggleFavorite(id)
    this.setData({ picks: this.data.picks.map((pick) => pick.id === id ? { ...pick, favorite } : pick) })
    wx.showToast({ title: favorite ? "已收藏" : "已取消", icon: "none" })
  }
})
