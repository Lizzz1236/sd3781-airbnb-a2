# SD3781 Assignment 2 · Korean stays

Lum Lok Yi Liz 的住宿介面設計。老師可免登入開啟 [三頁住宿網站](https://sd3781-a2-stays.vercel.app/) 和 [R8 Storybook：STAY 2572 房源卡](https://sd3781-a2-storybook.vercel.app/?path=/story/r8-listing-card--stay-2572)。也可以直接[試用 R8 Button](https://sd3781-a2-storybook.vercel.app/?path=/story/r8-button--try-buttons)。

2026 年 12 月 9 日，以下兩個 Vercel Production 專案以 `9d01990` 版本已測試的靜態檔分別發佈，沒有連接 Git 自動部署。已用未登入的瀏覽器完成日期選擇、測試訂房、從房源卡進入 STAY 2572，以及用鍵盤試按 Search。GitHub repository 目前維持私人。以下目錄也可以從原始碼獨立建置。

| Vercel Project（建議名稱） | Root Directory | 打開後會看到 |
| --- | --- | --- |
| `sd3781-a2-storybook` | `apps/components` | R8 Button 與 Listing Card 的 Storybook；選 Stay 2572，再按 View stay 進入詳情 |
| `sd3781-a2-stays` | `apps/stays` | 10 間韓國住宿的首頁、住宿詳情和測試預訂流程 |

在 Vercel 的 **New Project → Import Git Repository** 選擇本 repository，分兩次建立專案。每次先設定對應的 Root Directory，再部署。各目錄的 `vercel.json` 提供建置指令和輸出目錄。保留兩個 Project 各自的 Production Domain；不要把 Dashboard 內的管理網址或預覽環境臨時網址交給老師。

部署後，在沒有登入 GitHub 或 Vercel 的無痕視窗測試：Storybook 能否試按 Button，以及從房源卡進入相符的住宿；網站能否選擇日期、人數並完成測試預訂。若要交 GitHub 連結，亦須確認未登入的老師能閱讀程式碼。私人 repository 只供準備，不能當免登入的最終連結。

## 課堂紀錄

元件計劃及已有的人手審閱紀錄隨 DS-Starter 元件專案保存。R8 的 Button 和 Listing Card 不是三頁的完整元件清單。三頁預覽可以運作，不等於所有元件已完成個別審閱與簽核。老師要求的最終整合及 1–2 頁 Review Log 還需獨立完成。

老師提供的 DS-Starter 為 ZIP，不含 `.git` 歷史。`docs/website-checkpoints.tsv` 引用整合前網站真實保存的版本編號和時間，供對照設計修訂；那些版本不是這個 repository 的新提交，也不是學生的簽核。
