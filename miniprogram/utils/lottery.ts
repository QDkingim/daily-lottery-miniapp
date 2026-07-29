export type LotteryType = "ssq" | "dlt"
export type PickMode = "random" | "hot" | "cold" | "balanced"

export interface LotteryConfig {
  key: LotteryType
  name: string
  frontLabel: string
  backLabel: string
  frontMax: number
  frontCount: number
  backMax: number
  backCount: number
  drawDays: number[]
}

export interface NumberWeight {
  number: number
  hotWeight: number
  coldWeight: number
  category: "热" | "温" | "冷"
}

export interface LotteryPick {
  front: number[]
  back: number[]
}

export const LOTTERIES: Record<LotteryType, LotteryConfig> = {
  ssq: {
    key: "ssq", name: "双色球", frontLabel: "红球", backLabel: "蓝球",
    frontMax: 33, frontCount: 6, backMax: 16, backCount: 1, drawDays: [0, 2, 4]
  },
  dlt: {
    key: "dlt", name: "大乐透", frontLabel: "前区", backLabel: "后区",
    frontMax: 35, frontCount: 5, backMax: 12, backCount: 2, drawDays: [1, 3, 6]
  }
}

const range = (max: number) => Array.from({ length: max }, (_, index) => index + 1)

export function getTodayLottery(date = new Date()): LotteryType {
  const day = date.getDay()
  if (LOTTERIES.dlt.drawDays.includes(day)) return "dlt"
  if (LOTTERIES.ssq.drawDays.includes(day)) return "ssq"
  return "dlt"
}

export function isDrawDay(type: LotteryType, date = new Date()): boolean {
  return LOTTERIES[type].drawDays.includes(date.getDay())
}

export function sampleUniform(max: number, count: number, random = Math.random): number[] {
  const pool = range(max)
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1))
    const value = pool[index]
    pool[index] = pool[target]
    pool[target] = value
  }
  return pool.slice(0, count).sort((a, b) => a - b)
}

export function sampleWeighted(
  items: NumberWeight[],
  count: number,
  mode: "hot" | "cold",
  random = Math.random
): number[] {
  const pool = items.slice()
  const selected: number[] = []
  while (selected.length < count && pool.length) {
    const weights = pool.map((item) => mode === "hot" ? item.hotWeight : item.coldWeight)
    const total = weights.reduce((sum, value) => sum + value, 0)
    let cursor = random() * total
    let pickedIndex = pool.length - 1
    for (let index = 0; index < pool.length; index += 1) {
      cursor -= weights[index]
      if (cursor < 0) { pickedIndex = index; break }
    }
    selected.push(pool[pickedIndex].number)
    pool.splice(pickedIndex, 1)
  }
  return selected.sort((a, b) => a - b)
}

function sampleBalanced(items: NumberWeight[], count: number, random = Math.random): number[] {
  const groups = {
    "热": items.filter((item) => item.category === "热"),
    "温": items.filter((item) => item.category === "温"),
    "冷": items.filter((item) => item.category === "冷")
  }
  const desired = [Math.ceil(count / 3), Math.floor(count / 3), count - Math.ceil(count / 3) - Math.floor(count / 3)]
  const labels: Array<"热" | "温" | "冷"> = ["热", "温", "冷"]
  const selected: number[] = []
  labels.forEach((label, index) => {
    const available = groups[label].filter((item) => !selected.includes(item.number))
    selected.push(...sampleWeighted(available, Math.min(desired[index], available.length), label === "冷" ? "cold" : "hot", random))
  })
  if (selected.length < count) {
    const remaining = items.filter((item) => !selected.includes(item.number))
    selected.push(...sampleWeighted(remaining, count - selected.length, "hot", random))
  }
  return selected.sort((a, b) => a - b)
}

function pickArea(max: number, count: number, mode: PickMode, weights?: NumberWeight[], random = Math.random): number[] {
  if (mode === "random") return sampleUniform(max, count, random)
  if (!weights || weights.length !== max) throw new Error("历史统计数据尚未加载")
  if (mode === "balanced") return sampleBalanced(weights, count, random)
  return sampleWeighted(weights, count, mode, random)
}

export function generatePick(
  type: LotteryType,
  mode: PickMode,
  weights?: { front: NumberWeight[]; back: NumberWeight[] },
  random = Math.random
): LotteryPick {
  const config = LOTTERIES[type]
  return {
    front: pickArea(config.frontMax, config.frontCount, mode, weights?.front, random),
    back: pickArea(config.backMax, config.backCount, mode, weights?.back, random)
  }
}

export function distributePickModes(modes: PickMode[], count: number): PickMode[] {
  if (!modes.length) throw new Error("至少选择一种选号方式")
  return Array.from({ length: count }, (_, index) => modes[index % modes.length])
}

export const formatNumber = (value: number) => value.toString().padStart(2, "0")
