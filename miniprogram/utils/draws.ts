import { formatNumber, LotteryType, NumberWeight } from "./lottery"

const stats = require("./stats") as {
  buildWeights(draws: DrawResult[], area: "front" | "back", max: number): NumberWeight[]
  buildPositionWeights(draws: DrawResult[], position: number): NumberWeight[]
  buildAggregateDigitWeights(draws: DrawResult[]): NumberWeight[]
}

export interface DrawResult {
  lottery: LotteryType
  lotteryName: string
  issue: string
  drawDate: string
  frontNumbers: number[]
  backNumbers: number[]
  frontText: string[]
  backText: string[]
  saleAmount?: string
  source: string
  note: string
}

interface CloudDraw {
  lottery: LotteryType
  lotteryName: string
  issue: string
  drawDate: string
  frontNumbers: number[]
  backNumbers: number[]
  saleAmount?: string
  source: string
}

interface CloudResult {
  ok: boolean
  message?: string
  data?: Partial<Record<LotteryType, CloudDraw[]>>
}

export async function fetchDraws(refresh = false): Promise<Record<LotteryType, DrawResult[]>> {
  const response = await wx.cloud.callFunction({
    name: "lotteryData",
    data: { action: refresh ? "refresh" : "list" }
  })
  const result = response.result as CloudResult
  if (!result?.ok || !result.data) throw new Error(result?.message || "开奖数据获取失败")

  return {
    ssq: formatDraws(result.data.ssq || []),
    dlt: formatDraws(result.data.dlt || []),
    pl3: formatDraws(result.data.pl3 || []),
    pl5: formatDraws(result.data.pl5 || [])
  }
}

function formatDraws(draws: CloudDraw[]): DrawResult[] {
  return draws.map((draw) => ({
    ...draw,
    frontText: draw.frontNumbers.map(draw.lottery === "pl3" || draw.lottery === "pl5" ? String : formatNumber),
    backText: draw.backNumbers.map(formatNumber),
    note: "数据来自阿里云市场接口，请以官方开奖结果为准"
  }))
}

export function buildWeights(draws: DrawResult[], area: "front" | "back", max: number): NumberWeight[] {
  return stats.buildWeights(draws, area, max)
}

export const buildPositionWeights = (draws: DrawResult[], position: number): NumberWeight[] => stats.buildPositionWeights(draws, position)
export const buildAggregateDigitWeights = (draws: DrawResult[]): NumberWeight[] => stats.buildAggregateDigitWeights(draws)
