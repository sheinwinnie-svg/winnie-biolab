# BioCode Lab 生物程式實驗室

以 HTML、CSS、JavaScript 製作的繁體中文靜態作品集。無需安裝 npm 套件，沒有後端或資料庫。包含三個互動教學實驗：體重變化、DNA 序列 GC 分析、心率與心電圖概念模擬。

## 專案結構

- index.html — 頁面結構
- styles/style.css — 配色與響應式排版
- scripts/main.js — DOM、表單、數值計算與 Canvas
- README.md — 本說明

本網站的部署版將這三個前端檔案放在 dist/，可攜版 ZIP 則已將它們放在專案根目錄。

## VS Code 本機開啟

1. 解壓縮 ZIP，使用 VS Code 的「開啟資料夾」選擇解壓縮後的資料夾。
2. 直接雙擊 index.html，或使用 VS Code Live Server 開啟。
3. 修改 styles/style.css 的 --green 色碼，儲存後重新整理瀏覽器。

## Git 與 GitHub Pages

在 VS Code 終端機執行：

```bash
git init -b main
git add .
git commit -m "feat: create BioCode Lab"
```

如果 Git 尚未設定身份，先執行 git config user.name "你的名字" 與 git config user.email "你的 GitHub 電郵或 noreply 電郵"。

在自己的 GitHub 帳號建立新的空白公開 repository（例如 BioCodeLab；勿勾選初始化 README），然後執行：

```bash
git remote add origin https://github.com/你的帳號/BioCodeLab.git
git push -u origin main
```

上述 URL 請替換成自己的真實 repository URL。首次 push 依 GitHub 登入指引授權，切勿將密碼或 token 放到程式碼。GitHub 的 Settings → Pages → Build and deployment → Deploy from a branch → main → / (root) → Save。等待 GitHub Pages 部署完成後，使用 Pages 顯示的網址。

更新用：
```bash
git add .
git commit -m "style: update homepage colors"
git push
```

## 說明與限制

- 體重計算是數學與單位換算練習，無法判定健康情況。
- DNA 分析接受 A/T/G/C/N 與單筆 FASTA；GC% 排除未知 N。
- ECG 波形由數學函數合成，僅作心率與波形概念教學，不代表實際生理訊號。
- 不保存個資，無需網路即可使用互動工具。
