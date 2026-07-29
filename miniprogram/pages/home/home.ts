import { buildWeights, fetchDraws } from "../../utils/draws"
import { distributePickModes, formatNumber, generatePick, getTodayLottery, isDrawDay, LOTTERIES, LotteryType, NumberWeight, PickMode } from "../../utils/lottery"
import { addRecords, PickRecord, toggleFavorite } from "../../utils/storage"

const MODE_NAMES: Record<PickMode, string> = {
  random: "完全随机", hot: "热号优先", cold: "冷号优先", balanced: "冷热均衡"
}

const MIN_PICK_COUNT = 1
const MAX_PICK_COUNT = 10

Page({
  data: {
    lottery: "ssq" as LotteryType,
    lotteryName: "双色球",
    drawStatus: "",
    dateText: "",
    modes: [
      { key: "random", name: "完全随机", selected: true },
      { key: "hot", name: "热号优先", selected: false },
      { key: "cold", name: "冷号优先", selected: false },
      { key: "balanced", name: "冷热均衡", selected: false }
    ],
    selectedModes: ["random"] as PickMode[],
    pickCount: 1,
    picks: [] as PickRecord[],
    isPreview: true,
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
      dateText: `${now.getMonth() + 1}月${now.getDate()}日 星期${"日一二三四五六"[now.getDay()]}`,
      pickCount: MIN_PICK_COUNT
    })
    this.generatePreview()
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
    this.generatePreview()
  },

  selectMode(event: WechatMiniprogram.TouchEvent) {
    const mode = event.currentTarget.dataset.mode as PickMode
    if (mode !== "random" && !this.data.statsReady) {
      wx.showToast({ title: "历史统计尚未加载", icon: "none" })
      return
    }
    const selectedModes = this.data.selectedModes.includes(mode)
      ? this.data.selectedModes.filter((item) => item !== mode)
      : [...this.data.selectedModes, mode]
    if (!selectedModes.length) {
      wx.showToast({ title: "至少保留一种选号方式", icon: "none" })
      return
    }
    this.setData({
      selectedModes,
      modes: this.data.modes.map((item) => ({ ...item, selected: selectedModes.includes(item.key as PickMode) }))
    })
  },

  adjustCount(event: WechatMiniprogram.TouchEvent) {
    const delta = Number(event.currentTarget.dataset.delta)
    const pickCount = Math.min(Math.max(this.data.pickCount + delta, MIN_PICK_COUNT), MAX_PICK_COUNT)
    if (pickCount === this.data.pickCount) return
    this.setData({ pickCount })
  },

  generatePreview() {
    this.generatePicks(1, false)
  },

  generate() {
    this.generatePicks(this.data.pickCount, true)
  },

  generatePicks(pickCount: number, save: boolean) {
    const { lottery, lotteryName, selectedModes } = this.data
    const now = new Date()
    const batchId = String(now.getTime())
    const pickModes = distributePickModes(selectedModes, pickCount)
    const picks: PickRecord[] = pickModes.map((mode, index) => {
      const pick = generatePick(lottery, mode, this.weights[lottery])
      return {
        ...pick,
        id: `${now.getTime()}-${index}`,
        batchId,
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
    if (save) addRecords(picks)
    this.setData({ picks, isPreview: !save })
  },

  favorite(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string
    const favorite = toggleFavorite(id)
    this.setData({ picks: this.data.picks.map((pick) => pick.id === id ? { ...pick, favorite } : pick) })
    wx.showToast({ title: favorite ? "已收藏" : "已取消", icon: "none" })
  },

  copyPicks() {
    if (!this.data.picks.length) {
      wx.showToast({ title: "暂无可复制号码", icon: "none" })
      return
    }
    const lines = this.data.picks.map((pick) => {
      const front = pick.frontText.join(" ")
      const back = pick.backText.join(" ")
      return `${front} + ${back}`
    })
    const text = lines.join("\n")

    wx.setClipboardData({
      data: text,
      success: () => wx.showToast({ title: "本组号码已复制", icon: "success" })
    })
  }
})
