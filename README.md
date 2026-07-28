# 每日开奖签

微信原生 TypeScript 小程序 MVP，支持大乐透和双色球的随机选号、真实历史冷热加权、本地收藏与开奖查询。

## 运行

1. 打开微信开发者工具。
2. 导入当前目录，或选择 `project.config.json`。
3. 使用正式小程序 AppID，开通微信云开发环境。
4. 在开发者工具中右键 `cloudfunctions/lotteryData`，选择“上传并部署：云端安装依赖”。
5. 在该云函数配置中添加环境变量 `ALIYUN_LOTTERY_APPCODE`，值为购买接口后获得的 AppCode。
6. 创建云数据库集合 `lottery_draws`，仅允许云函数读写。

## 数据接入

- 云函数调用 `https://jmcpcx.market.alicloudapi.com/lottery/winning/numbers/his`。
- 鉴权使用 `Authorization: APPCODE {AppCode}`，密钥只保存在云函数环境变量中。
- 双色球使用供应商编码 `ssq`，大乐透使用 `cjdlt`；小程序内部统一使用 `dlt`。
- 每个彩种缓存最近 50 期，冷热权重由这些真实历史开奖计算。
- 云函数校验期号、日期、号码数量、范围与重复号码；无有效数据时前端显示错误，不展示伪造开奖。

## 数据库索引

建议为 `lottery_draws` 创建组合索引：

```text
lottery 升序 + issue 降序
```

首次打开会从阿里云接口拉取并缓存数据。开奖结果页的“刷新数据”会强制重新拉取，因此不要频繁点击。

本工具不售彩、不导流购彩、不承诺提高中奖概率。
