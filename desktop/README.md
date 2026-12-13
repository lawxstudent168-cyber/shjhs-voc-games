# 英語出題工具 Windows 桌面版

共用正式網站的五個出題／審題頁面。桌面建置以本機 IndexedDB 讀取 CSV 題庫與草稿，帳號及驗證流程由桌面入口接替。

## Windows 建置

在倉庫根目錄執行 `npm ci --ignore-scripts`。Tauri 需要 Rust、Visual Studio C++ Build Tools 和 WebView2。依下列順序建置。

1. `npm run desktop:tauri`，NSIS 安裝檔位於 `desktop/src-tauri/target/release/bundle/nsis/`。
2. `npm run desktop:electron:win`，NSIS 安裝檔位於 `desktop/installers/`。

GitHub Actions 的 Windows exam desktop installers 工作流程也會依相同順序打包。共用介面可用 `npm run desktop:dev` 開啟，驗證完整靜態資產則用 `npm run desktop:build` 後以 HTTP 服務開啟 `desktop/dist`。

## 本機題庫

首頁接受 UTF-8 CSV。單字、中文釋義與例句放在同一份單字檔，中文例句可填 `example_zh`。文法題庫的 `answer` 使用 1 至 4。匯入前先確認筆數，每次儲存會取代該類題庫。兩個安裝版各自保管本機資料，可使用同一份原始 CSV 分別匯入。

桌面版以本機釋義為準。尚需在 Windows 開啟兩種安裝檔，驗證文字辨識、Word、PDF、首末頁與實際列印。
