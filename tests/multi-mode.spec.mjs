import assert from "node:assert/strict"
import { distributePickModes } from "../miniprogram/utils/lottery.ts"

assert.deepEqual(
  distributePickModes(["random", "hot", "balanced"], 5),
  ["random", "hot", "balanced", "random", "hot"]
)
assert.deepEqual(distributePickModes(["cold"], 3), ["cold", "cold", "cold"])
assert.throws(() => distributePickModes([], 2), /至少选择一种选号方式/)

console.log("Multi-mode distribution tests passed.")
