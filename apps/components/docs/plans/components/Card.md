---
kind: component
component: Card
revision: 1
status: approved
source_kind: figma
source_url: https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-33817
facts_complete: true
open_questions: 0
---

# 首頁房源卡 · R8

Liz 於 2026-12-09 03:51 HKT 回覆「可以，你做吧」，批准照現有 Figma 做首頁卡：保留原封面、名稱、地點、住宿風格、每晚價格及玫紅色 View stay；同一卡片接受不同住宿資料，點擊進入相應詳情。此為實作授權，不是成品簽核。

實作基準：STAY 2572 原卡 3348:33817 是一個畫框（不是獨立 Figma 元件集）；在程式沿用 DS-Starter Card 容器及已審閱的 Button，不另造房源專用按鈕。卡片 303 × 454 px，圖片 303 × 248 px；原位置、灰色說明及價格文字由本次學生匯出逐層核對。各房源從同一份 R8 目錄提供正確圖像和內容，只有 CTA 負責開啟相應住宿；元件不處理付款或下訂。只做 Storybook 展示，不改 Figma 或已交付網站。

驗證：逐間對照資料和相片；STAY 尺寸與字體、滑過／按住／移開、Tab 和 Enter/Space、進入相應詳情及返回、手機寬度、保留舊 Button 故事。檢查後仍需人手審閱。

## 2. Nested parts

| Figma instance | Kit component and props | Status |
| --- | --- | --- |
| View / stay2572 · 3348:33825 | Button variant="primary", children="View stay" | confirmed |

Location and style retain #717171; heading and price retain #222222. The card surface is transparent.
