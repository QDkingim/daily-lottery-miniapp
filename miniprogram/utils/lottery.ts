export type LotteryType = "ssq" | "dlt" | "pl3" | "pl5"
export type PickMode = "random" | "hot" | "cold" | "balanced"
export type Pl3Play = "direct" | "group3" | "group6"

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
  orderedDigits?: boolean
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
  },
  pl3: {
    key: "pl3", name: "排列3", frontLabel: "百十个位", backLabel: "",
    frontMax: 9, frontCount: 3, backMax: 0, backCount: 0, drawDays: [0, 1, 2, 3, 4, 5, 6],
    orderedDigits: true
  },
  pl5: {
    key: "pl5", name: "排列5", frontLabel: "万千百十个位", backLabel: "",
    frontMax: 9, frontCount: 5, backMax: 0, backCount: 0, drawDays: [0, 1, 2, 3, 4, 5, 6],
    orderedDigits: true
  }
}

const range = (max: number) => Array.from({ length: max }, (_, index) => index + 1)

export function getTodayLottery(date = new Date()): LotteryType {
  const day = date.getDay()
  if (LOTTERIES.dlt.drawDays.includes(day)) return "dlt"
  if (LOTTERIES.ssq.drawDays.includes(day)) return "ssq"
  return "dlt"
}

function sampleWeightedDigit(items: NumberWeight[], mode: "hot" | "cold", random = Math.random): number {
  const weights = items.map((item) => mode === "hot" ? item.hotWeight : item.coldWeight)
  const total = weights.reduce((sum, value) => sum + value, 0)
  let cursor = random() * total
  for (let index = 0; index < items.length; index += 1) {
    cursor -= weights[index]
    if (cursor < 0) return items[index].number
  }
  return items[items.length - 1].number
}

function pickDigit(mode: PickMode, weights: NumberWeight[] | undefined, position: number, random = Math.random): number {
  if (mode === "random" || (mode === "balanced" && position % 3 === 1)) return Math.floor(random() * 10)
  if (!weights || weights.length !== 10) throw new Error("有序数字彩种历史统计数据尚未加载")
  const weightedMode = mode === "balanced" ? (position % 3 === 0 ? "hot" : "cold") : mode
  return sampleWeightedDigit(weights, weightedMode, random)
}

function generateOrderedDirectPick(
  count: number,
  mode: PickMode,
  positions: NumberWeight[][] | undefined,
  random = Math.random
): LotteryPick {
  return {
    front: Array.from({ length: count }, (_, position) => pickDigit(mode, positions?.[position], position, random)),
    back: []
  }
}

function generatePl3Pick(
  mode: PickMode,
  play: Pl3Play,
  positions: NumberWeight[][] | undefined,
  aggregate: NumberWeight[] | undefined,
  random = Math.random
): LotteryPick {
  if (play === "direct") {
    return generateOrderedDirectPick(3, mode, positions, random)
  }

  const pickGroupDigit = (selected: number[], position: number) => {
    const available = Array.from({ length: 10 }, (_, digit) => digit).filter((digit) => !selected.includes(digit))
    if (mode === "random" || (mode === "balanced" && position === 1)) {
      return available[Math.floor(random() * available.length)]
    }
    if (!aggregate || aggregate.length !== 10) throw new Error("排列3历史统计数据尚未加载")
    const weightedMode = mode === "balanced" ? (position === 0 ? "hot" : "cold") : mode
    return sampleWeightedDigit(aggregate.filter((item) => available.includes(item.number)), weightedMode, random)
  }
  const first = pickGroupDigit([], 0)
  const second = pickGroupDigit([first], 1)
  if (play === "group3") return { front: [first, first, second].sort((a, b) => a - b), back: [] }
  const third = pickGroupDigit([first, second], 2)
  return { front: [first, second, third].sort((a, b) => a - b), back: [] }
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
  weights?: { front: NumberWeight[]; back: NumberWeight[]; positions?: NumberWeight[][]; aggregate?: NumberWeight[] },
  random = Math.random,
  play: Pl3Play = "direct"
): LotteryPick {
  if (type === "pl3") return generatePl3Pick(mode, play, weights?.positions, weights?.aggregate, random)
  if (type === "pl5") return generateOrderedDirectPick(5, mode, weights?.positions, random)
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
export const formatDigit = (value: number) => String(value)
