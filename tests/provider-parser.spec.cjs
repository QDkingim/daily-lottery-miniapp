const assert = require("node:assert/strict")
const { normalizeHistory, parseOpenCode } = require("../cloudfunctions/lotteryData/parser")

assert.deepEqual(parseOpenCode("ssq", "01,02,03,04,05,06+07"), {
  frontNumbers: [1, 2, 3, 4, 5, 6], backNumbers: [7]
})
assert.deepEqual(parseOpenCode("dlt", "01,02,03,04,05+06+07"), {
  frontNumbers: [1, 2, 3, 4, 5], backNumbers: [6, 7]
})
assert.deepEqual(parseOpenCode("dlt", "01 02 03 04 05 06 07"), {
  frontNumbers: [1, 2, 3, 4, 5], backNumbers: [6, 7]
})
assert.deepEqual(parseOpenCode("pl3", "007"), {
  frontNumbers: [0, 0, 7], backNumbers: []
})
assert.deepEqual(parseOpenCode("pl3", "8,8,8"), {
  frontNumbers: [8, 8, 8], backNumbers: []
})
assert.deepEqual(parseOpenCode("pl5", "0,0,3,8,8"), {
  frontNumbers: [0, 0, 3, 8, 8], backNumbers: []
})
assert.deepEqual(parseOpenCode("pl5", "00388"), {
  frontNumbers: [0, 0, 3, 8, 8], backNumbers: []
})

const history = normalizeHistory("ssq", {
  code: 200,
  data: { items: [{ expect: "2025061", openCode: "04,06,10,16,17,23+12", time: "2025-06-02 21:15:00" }] }
})
assert.equal(history[0].issue, "2025061")
assert.equal(history[0].drawDate, "2025-06-02")
assert.throws(() => parseOpenCode("ssq", "01,01,03,04,05,06+07"))
assert.throws(() => parseOpenCode("dlt", "01,02,03,04,36+06+07"))
assert.throws(() => parseOpenCode("pl3", "1,2"))
assert.throws(() => parseOpenCode("pl3", "1,2,10"))
assert.throws(() => parseOpenCode("pl5", "0,0,3,8"))
assert.throws(() => parseOpenCode("pl5", "0,0,3,8,10"))

console.log("Provider parser tests passed.")
