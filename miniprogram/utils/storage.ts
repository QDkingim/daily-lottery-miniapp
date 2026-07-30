import { LotteryPick, LotteryType, PickMode, Pl3Play } from "./lottery"

export interface PickRecord extends LotteryPick {
  id: string
  batchId?: string
  lottery: LotteryType
  lotteryName: string
  mode: PickMode
  modeName: string
  play?: Pl3Play
  playName?: string
  createdAt: string
  favorite: boolean
  frontText: string[]
  backText: string[]
}

const STORAGE_KEY = "lottery-pick-records"

export function getRecords(): PickRecord[] {
  return (wx.getStorageSync(STORAGE_KEY) as PickRecord[]) || []
}

export function addRecords(records: PickRecord[]): void {
  wx.setStorageSync(STORAGE_KEY, [...records, ...getRecords()].slice(0, 100))
}

export function toggleFavorite(id: string): boolean {
  let favorite = false
  const records = getRecords().map((record) => {
    if (record.id !== id) return record
    favorite = !record.favorite
    return { ...record, favorite }
  })
  wx.setStorageSync(STORAGE_KEY, records)
  return favorite
}

export function clearRecords(): void {
  wx.removeStorageSync(STORAGE_KEY)
}
