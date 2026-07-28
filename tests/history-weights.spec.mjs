import assert from "node:assert/strict"
import stats from "../miniprogram/utils/stats.js"

const { buildWeights } = stats

const draws = Array.from({ length: 50 }, (_, index) => ({
  lottery: "ssq",
  lotteryName: "双色球",
  issue: String(2026001 + index),
  drawDate: "2026-01-01",
  frontNumbers: [1, 2, 3, 4, 5, (index % 28) + 6],
  backNumbers: [(index % 16) + 1],
  frontText: [],
  backText: [],
  source: "test",
  note: "test"
}))

const weights = buildWeights(draws, "front", 33)
assert.equal(weights.length, 33)
assert.equal(weights.find((item) => item.number === 1)?.category, "热")
assert.ok(weights.find((item) => item.number === 1).hotWeight > weights.find((item) => item.number === 33).hotWeight)
assert.ok(weights.find((item) => item.number === 33).coldWeight > weights.find((item) => item.number === 1).coldWeight)

console.log("History weight calculation tests passed.")
