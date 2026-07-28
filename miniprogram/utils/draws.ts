import { LotteryType } from "./lottery"

export interface DrawResult {
  lottery: LotteryType
  lotteryName: string
  issue: string
  drawDate: string
  frontText: string[]
  backText: string[]
  note: string
}

// Placeholder adapter: replace with validated server data before production release.
export const DEMO_DRAWS: DrawResult[] = [
  {
    lottery: "ssq", lotteryName: "双色球", issue: "演示 001", drawDate: "数据接口待接入",
    frontText: ["03", "08", "12", "19", "26", "31"], backText: ["09"], note: "演示数据，不是实际开奖结果"
  },
  {
    lottery: "dlt", lotteryName: "大乐透", issue: "演示 001", drawDate: "数据接口待接入",
    frontText: ["02", "11", "17", "24", "33"], backText: ["04", "10"], note: "演示数据，不是实际开奖结果"
  }
]
