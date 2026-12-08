---
kind: component
component: Button
revision: 2
status: approved
source_kind: figma
source_url: https://www.figma.com/design/mccMqKYOhl86xCDNeCbr7A/?node-id=3348-33755
facts_complete: true
open_questions: 0
---

# Button：第一份 Storybook 計劃

**Liz 要決定的事：** 保留 R8 現有按鈕的顏色、文字和大小，並為真實網頁補上滑過、按下、鍵盤焦點和停用效果。這一輪只做按鈕，不改 Figma、不動房源或頁面排版。批准計劃後才開始實作；試用成品後才簽核。

## 你現在的 Figma

你分享的節點 `3348:33756` 是 **A2 R8 Korea — Native journeys**。快照顯示原型起點是 Home。Home 為 1440 × 1100，Listing Detail 為 1440 × 1040，Checkout 為 1440 × 940。三個主畫板內的主要內容都有可追溯的元件實例，指向同一檔案的 **A2 R8 Korea — Linked components**。匯出檔有三張畫板預覽，沒有匯出警告。

有兩點要留作之後核對。這兩個 R8 頁面中，匯出器只讀到日期和人數的兩條點擊連線；`Hit / Search` 沒有動作，也沒有讀到從詳情頁 Reserve 前往 Checkout 的連線。下面的動作是網站實作計劃，不是聲稱 Figma Present 已能完成整段流程。這兩頁的快照也沒有返回已綁定的色彩變數；原有 UI Kit 的其他頁面不在此次匯出範圍。

## 四個可以直接對照的按鈕

| 用途 | R8 的文字 | Figma 節點 | 寬 × 高 | 外觀 |
|---|---|---|---|---|
| 首頁搜尋 | Search | `3348:33789` | 196 × 53 | 玫紅底、白字 |
| 詳情頁預訂 | Reserve | `3348:34454` | 332 × 47 | 玫紅底、白字 |
| 查看行程 | Review trip | `3348:34640` | 270 × 44 | 白底、深色字、淺灰框 |
| 確認示範付款 | Confirm test payment | `3348:34660` | 430 × 48 | 玫紅底、白字 |

四個主元件都只有一個文字子圖層，沒有圖示或巢狀元件。圓角為 8 px；文字是 Inter Semi Bold，15 px，行高 23 px，置中。主要按鈕用 `#D33267` 配 `#FFFFFF`；次要操作用白底、`#222222` 文字和 1 px `#DDDDDD` 邊框。這些是這次匯出的實測值，不沿用較早版本的尺寸。

## 需要你決定的互動樣式

這四個 R8 按鈕沒有各自的 Hover、Pressed、Focus 或 Disabled 變體。以下是建議補到 Storybook 的規格，並非從 Figma 量得。動作只改顏色或加外框，不改尺寸，以免旁邊的欄位跳動。

| 操作 | 主要按鈕 | 白底描邊按鈕 |
|---|---|---|
| 滑鼠移入（Hover） | 背景變為較深玫紅 `#B52955`，保留白字 | 背景變為 `#F7F7F7`，保留原來文字和邊框 |
| 按住（Pressed） | 背景再加深至 `#972347` | 背景變為 `#EEEEEE` |
| 用 Tab 移到按鈕（Focus） | 顯示 2 px 深色 `#222222` 外框，與按鈕相隔 2 px | 同左 |
| 不可使用（Disabled） | `#E8E8E8` 底、`#595959` 字，不觸發動作 | 同左；保留淺灰邊框 |

首頁已選中的 Hanok 等風格篩選要持續顯示選取狀態，不能當成「滑鼠正按住」。本輪不改篩選、標籤頁、帶圖示按鈕或連結。

## 實作和驗收方式

沿用老師 DS-Starter 的 `Button`，不為四段文字另建四個元件。使用既有 `variant="primary"` 和 `variant="outline"`；文字由 `children` 傳入，整個按鈕都可點擊。維持原生 `button`、`onClick`、`disabled` 和預設 `type="button"`。啟用時 Enter／Space 可以操作；停用時不接受點擊、鍵盤啟動或 Tab 焦點。只在 R8 草案所選範圍套用新樣式，不改 Starter 其他頁面的既有預設。四個實例在 Storybook 各有對照範例；版面決定其寬度，而非把某個文字永遠綁定某個寬度。

顏色由 DS-Starter 的語意 token 輸入產生；需就按鈕背景、文字、邊框、焦點和停用使用明確的角色名稱。Figma 未綁變數的讀數只作比對基準，不冒充現成的 token。實作範圍是 `src/components/Button/` 的樣式、展示及必要的元件調整，加上相應的 token 原始輸入；不直接改寫產生的 CSS 或部署網站。保留原有 `secondary`、`tertiary`、尺寸及 `hasIcon` 介面。

Storybook 會以可見的點擊結果測試，不接真實搜尋、預訂或付款。之後組頁時，Search 才套用搜尋條件，Reserve 才進入預訂流程，最後的 Confirm test payment 只完成模擬付款。每個例子都要實際用滑鼠及鍵盤測，並核對：**顏色角色是否正確、操作狀態是否分明、有沒有多加 Figma 沒有的東西、停用時能否阻止動作**。首次通過與失敗要照實記入 Review Log。

技術檢查安排：`pnpm ai:check Button`、`pnpm ai:verify Button`、`pnpm typecheck`、`pnpm ds:guard`，另做瀏覽器尺寸、實際顏色和鍵盤比對。未執行的檢查不記作通過。這一輪不代表其他元件已獲批准，也不是 Storybook 提交連結。

## 審閱紀錄

- 依據：學生提供的 `Airbnb-A2-R8-ReadOnly.json`（2026-12-09 00:46 香港時間），及老師 DS-Starter 的 Button 原始碼。快照 SHA-256：`cd91544a882c23c026681ffee6448d01f2d8177fa87d6599d1c871a980455f1a`。
- 現況：2026-12-09 00:55 HKT，Liz 選擇採用原玫紅、hover／pressed 加深、移開恢復的建議，此項設計問題已解決。Revision 1 參照舊畫板，不作本次實作基準。本次是實作前決定；成品仍須學生實際試按，未作人手簽核。
