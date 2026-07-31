import assert from "node:assert/strict"
import { generatePick, sampleWeighted } from "../miniprogram/utils/lottery.ts"

const rules = {
  ssq: { frontMax: 33, frontCount: 6, backMax: 16, backCount: 1 },
  dlt: { frontMax: 35, frontCount: 5, backMax: 12, backCount: 2 }
}

for (const lottery of ["ssq", "dlt"]) {
  const rule = rules[lottery]
  const weights = {
    front: makeWeights(rule.frontMax),
    back: makeWeights(rule.backMax)
  }
  for (const mode of ["random", "hot", "cold", "balanced"]) {
    for (let index = 0; index < 500; index += 1) {
      const pick = generatePick(lottery, mode, weights)
      assert.equal(pick.front.length, rule.frontCount)
      assert.equal(pick.back.length, rule.backCount)
      assert.equal(new Set(pick.front).size, rule.frontCount)
      assert.equal(new Set(pick.back).size, rule.backCount)
      assert.ok(pick.front.every((value) => value >= 1 && value <= rule.frontMax))
      assert.ok(pick.back.every((value) => value >= 1 && value <= rule.backMax))
    }
  }
}

function makeWeights(max) {
  return Array.from({ length: max }, (_, index) => {
    const score = index / Math.max(max - 1, 1)
    return {
      number: index + 1,
      category: score >= 0.75 ? "热" : score <= 0.25 ? "冷" : "温",
      hotWeight: 1 + score * 2,
      coldWeight: 3 - score * 2
    }
  })
}

const weights = makeWeights(33)
const hotCounts = new Map()
const coldCounts = new Map()
for (let index = 0; index < 10000; index += 1) {
  const hot = sampleWeighted(weights, 1, "hot")[0]
  const cold = sampleWeighted(weights, 1, "cold")[0]
  hotCounts.set(hot, (hotCounts.get(hot) || 0) + 1)
  coldCounts.set(cold, (coldCounts.get(cold) || 0) + 1)
}

const hottest = weights.reduce((best, item) => item.hotWeight > best.hotWeight ? item : best)
const coldest = weights.reduce((best, item) => item.coldWeight > best.coldWeight ? item : best)
assert.ok((hotCounts.get(hottest.number) || 0) > (coldCounts.get(hottest.number) || 0))
assert.ok((coldCounts.get(coldest.number) || 0) > (hotCounts.get(coldest.number) || 0))

console.log("Actual lottery module passed 4,000 invariant checks and weighting checks.")

const pl3Weights = {
  front: [],
  back: [],
  positions: [makeDigitWeights(), makeDigitWeights(), makeDigitWeights()],
  aggregate: makeDigitWeights()
}

for (const mode of ["random", "hot", "cold", "balanced"]) {
  for (let index = 0; index < 500; index += 1) {
    const direct = generatePick("pl3", mode, pl3Weights, Math.random, "direct").front
    const group3 = generatePick("pl3", mode, pl3Weights, Math.random, "group3").front
    const group6 = generatePick("pl3", mode, pl3Weights, Math.random, "group6").front
    assert.equal(direct.length, 3)
    assert.ok(direct.every((value) => value >= 0 && value <= 9))
    assert.equal(new Set(group3).size, 2)
    assert.equal(new Set(group6).size, 3)
  }
}

function makeDigitWeights() {
  return Array.from({ length: 10 }, (_, number) => ({
    number,
    category: number >= 7 ? "热" : number <= 2 ? "冷" : "温",
    hotWeight: 1 + number / 5,
    coldWeight: 3 - number / 5
  }))
}

console.log("PL3 direct, group3 and group6 invariant checks passed.")

const pl5Weights = {
  front: [],
  back: [],
  positions: Array.from({ length: 5 }, makeDigitWeights)
}

for (const mode of ["random", "hot", "cold", "balanced"]) {
  for (let index = 0; index < 500; index += 1) {
    const pick = generatePick("pl5", mode, pl5Weights).front
    assert.equal(pick.length, 5)
    assert.ok(pick.every((value) => value >= 0 && value <= 9))
  }
}
assert.deepEqual(generatePick("pl5", "random", pl5Weights, () => 0).front, [0, 0, 0, 0, 0])

console.log("PL5 five-position invariant checks passed.")
