function buildWeights(draws, area, max) {
  const counts = Array.from({ length: max }, () => 0)
  draws.slice(0, 50).forEach((draw) => {
    const numbers = area === "front" ? draw.frontNumbers : draw.backNumbers
    numbers.forEach((number) => { if (number >= 1 && number <= max) counts[number - 1] += 1 })
  })
  const ranked = counts.map((count, index) => ({ number: index + 1, count })).sort((a, b) => b.count - a.count || a.number - b.number)
  const hotCut = Math.ceil(max * 0.25)
  const coldCut = Math.floor(max * 0.75)
  const categories = new Map()
  ranked.forEach((item, index) => categories.set(item.number, index < hotCut ? "热" : index >= coldCut ? "冷" : "温"))
  const highest = Math.max(...counts, 1)

  return counts.map((count, index) => {
    const score = count / highest
    return {
      number: index + 1,
      category: categories.get(index + 1) || "温",
      hotWeight: 1 + score * 2,
      coldWeight: 3 - score * 2
    }
  })
}

function weightsFromCounts(counts, start) {
  const ranked = counts.map((count, index) => ({ number: index + start, count })).sort((a, b) => b.count - a.count || a.number - b.number)
  const hotCut = Math.ceil(counts.length * 0.25)
  const coldCut = Math.floor(counts.length * 0.75)
  const categories = new Map()
  ranked.forEach((item, index) => categories.set(item.number, index < hotCut ? "热" : index >= coldCut ? "冷" : "温"))
  const highest = Math.max(...counts, 1)
  return counts.map((count, index) => {
    const number = index + start
    const score = count / highest
    return { number, category: categories.get(number) || "温", hotWeight: 1 + score * 2, coldWeight: 3 - score * 2 }
  })
}

function buildPositionWeights(draws, position) {
  const counts = Array.from({ length: 10 }, () => 0)
  draws.slice(0, 50).forEach((draw) => {
    const digit = draw.frontNumbers[position]
    if (Number.isInteger(digit) && digit >= 0 && digit <= 9) counts[digit] += 1
  })
  return weightsFromCounts(counts, 0)
}

function buildAggregateDigitWeights(draws) {
  const counts = Array.from({ length: 10 }, () => 0)
  draws.slice(0, 50).forEach((draw) => {
    draw.frontNumbers.forEach((digit) => { if (Number.isInteger(digit) && digit >= 0 && digit <= 9) counts[digit] += 1 })
  })
  return weightsFromCounts(counts, 0)
}

module.exports = { buildWeights, buildPositionWeights, buildAggregateDigitWeights }
