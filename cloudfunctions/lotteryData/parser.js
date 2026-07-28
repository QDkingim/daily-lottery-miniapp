const RULES = {
  ssq: { name: "双色球", providerType: "ssq", frontMax: 33, frontCount: 6, backMax: 16, backCount: 1 },
  dlt: { name: "大乐透", providerType: "cjdlt", frontMax: 35, frontCount: 5, backMax: 12, backCount: 2 }
}

function normalizeType(type) {
  if (type === "ssq") return "ssq"
  if (type === "dlt" || type === "cjdlt") return "dlt"
  throw new Error("不支持的彩种")
}

function parseOpenCode(type, openCode) {
  const lottery = normalizeType(type)
  const rule = RULES[lottery]
  const matches = String(openCode || "").match(/\d+/g)
  const values = matches ? matches.map(Number) : []

  if (values.length !== rule.frontCount + rule.backCount) {
    throw new Error(`${rule.name}开奖号码数量不正确`)
  }

  const frontNumbers = values.slice(0, rule.frontCount)
  const backNumbers = values.slice(rule.frontCount)
  validateArea(frontNumbers, rule.frontCount, rule.frontMax, `${rule.name}前区`)
  validateArea(backNumbers, rule.backCount, rule.backMax, `${rule.name}后区`)
  return { frontNumbers, backNumbers }
}

function validateArea(numbers, count, max, label) {
  if (numbers.length !== count || new Set(numbers).size !== count) {
    throw new Error(`${label}号码数量或重复校验失败`)
  }
  if (numbers.some((number) => !Number.isInteger(number) || number < 1 || number > max)) {
    throw new Error(`${label}号码范围校验失败`)
  }
}

function normalizeItem(type, item) {
  const lottery = normalizeType(type)
  const numbers = parseOpenCode(lottery, item.openCode || item.number)
  const issue = String(item.expect || item.no || "").trim()
  const drawDate = String(item.time || item.date || "").slice(0, 10)

  if (!/^\d{5,}$/.test(issue)) throw new Error("开奖期号格式不正确")
  if (!/^\d{4}-\d{2}-\d{2}$/.test(drawDate)) throw new Error("开奖日期格式不正确")

  return {
    lottery,
    lotteryName: RULES[lottery].name,
    issue,
    drawDate,
    ...numbers,
    saleAmount: item.saleAmount ? String(item.saleAmount) : "",
    levels: Array.isArray(item.levels) ? item.levels : [],
    source: "jmcpcx.market.alicloudapi.com"
  }
}

function normalizeHistory(type, response) {
  if (!response || response.code !== 200 || !response.data || !Array.isArray(response.data.items)) {
    throw new Error((response && response.msg) || "历史开奖接口返回异常")
  }
  return response.data.items.map((item) => normalizeItem(type, item))
}

module.exports = { RULES, normalizeHistory, normalizeItem, normalizeType, parseOpenCode }
