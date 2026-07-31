import assert from "node:assert/strict"
import stats from "../miniprogram/utils/stats.js"

const { buildAggregateDigitWeights, buildPositionWeights, buildWeights } = stats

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

const pl3Draws = Array.from({ length: 50 }, () => ({ frontNumbers: [0, 5, 9] }))
const hundreds = buildPositionWeights(pl3Draws, 0)
const aggregate = buildAggregateDigitWeights(pl3Draws)
assert.equal(hundreds.length, 10)
assert.equal(hundreds.find((item) => item.number === 0).category, "热")
assert.ok(hundreds.find((item) => item.number === 0).hotWeight > hundreds.find((item) => item.number === 1).hotWeight)
assert.ok(aggregate.find((item) => item.number === 9).hotWeight > aggregate.find((item) => item.number === 1).hotWeight)

console.log("PL3 position and aggregate weight tests passed.")

const pl5Draws = Array.from({ length: 50 }, () => ({ frontNumbers: [0, 1, 2, 3, 8] }))
const units = buildPositionWeights(pl5Draws, 4)
assert.equal(units.length, 10)
assert.equal(units.find((item) => item.number === 8).category, "热")
assert.ok(units.find((item) => item.number === 8).hotWeight > units.find((item) => item.number === 9).hotWeight)

console.log("PL5 fifth-position weight tests passed.")
