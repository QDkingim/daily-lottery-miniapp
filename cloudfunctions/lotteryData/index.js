const cloud = require("wx-server-sdk")
const https = require("https")
const querystring = require("querystring")
const { RULES, normalizeHistory, normalizeType } = require("./parser")

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const COLLECTION = "lottery_draws"
const BASE_URL = "https://jmcpcx.market.alicloudapi.com"

function postForm(path, body) {
  const appCode = process.env.ALIYUN_LOTTERY_APPCODE
  if (!appCode) return Promise.reject(new Error("云函数未配置 ALIYUN_LOTTERY_APPCODE"))

  const payload = querystring.stringify(body)
  return new Promise((resolve, reject) => {
    const request = https.request(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        Authorization: `APPCODE ${appCode}`,
        "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
        "Content-Length": Buffer.byteLength(payload)
      },
      timeout: 10000
    }, (response) => {
      let raw = ""
      response.setEncoding("utf8")
      response.on("data", (chunk) => { raw += chunk })
      response.on("end", () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          const detail = raw.replace(/\s+/g, " ").slice(0, 200)
          reject(new Error(`上游接口 HTTP ${response.statusCode}${detail ? `：${detail}` : ""}`))
          return
        }
        try { resolve(JSON.parse(raw)) } catch { reject(new Error("上游接口返回了无效 JSON")) }
      })
    })
    request.on("timeout", () => request.destroy(new Error("上游接口请求超时")))
    request.on("error", reject)
    request.write(payload)
    request.end()
  })
}

async function fetchHistory(type) {
  const lottery = normalizeType(type)
  const response = await postForm("/lottery/winning/numbers/his", {
    type: RULES[lottery].providerType,
    count: 50
  })
  return normalizeHistory(lottery, response)
}

async function saveDraws(draws) {
  for (const draw of draws) {
    const id = `${draw.lottery}_${draw.issue}`
    await db.collection(COLLECTION).doc(id).set({ data: { ...draw, updatedAt: db.serverDate() } })
  }
}

async function getCached(type, limit = 50) {
  const lottery = normalizeType(type)
  const result = await db.collection(COLLECTION)
    .where({ lottery })
    .orderBy("issue", "desc")
    .limit(Math.min(Math.max(Number(limit) || 50, 1), 50))
    .get()
  return result.data
}

async function loadLottery(type, refresh) {
  let draws = await getCached(type)
  if (refresh || draws.length === 0) {
    const fresh = await fetchHistory(type)
    await saveDraws(fresh)
    draws = fresh.sort((a, b) => b.issue.localeCompare(a.issue))
  }
  return draws
}

exports.main = async (event) => {
  try {
    const action = (event && event.action) || "list"
    const refresh = action === "refresh"
    const requested = event && event.lottery
    const lotteries = requested ? [normalizeType(requested)] : ["ssq", "dlt", "pl3", "pl5"]
    const entries = await Promise.all(lotteries.map(async (lottery) => [lottery, await loadLottery(lottery, refresh)]))
    return { ok: true, data: Object.fromEntries(entries), updatedAt: new Date().toISOString() }
  } catch (error) {
    console.error(error)
    return { ok: false, message: error instanceof Error ? error.message : "开奖数据获取失败" }
  }
}
