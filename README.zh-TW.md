<p align="center"><img src="assets/teambell.png" width="80" alt="Teambell"></p>

<h1 align="center">Teambell</h1>

<p align="center">網站上的來電，全公司都接得到。</p>

<p align="center"><a href="https://juyue.tw/zh/products/call">產品介紹</a> · <a href="https://juyue.tw/zh/contact">聯絡我們</a></p>

[English](README.md) · **繁體中文** · [日本語](README.ja.md) · [Français](README.fr.md)

<img src="assets/teambell-hero.jpg" alt="Mac 上的 Teambell 來電與旁邊的 iPhone">

訪客在你的網站按一下，就能用瀏覽器和你的公司通話。不用撥號，也不用安裝。你的團隊用 Mac 或 iPhone 接聽。

這裡是在訪客瀏覽器裡執行的程式，公開出來，讓你清楚知道它做了什麼。伺服器、App 與主控台不在這個專案裡。

## 開始使用

在網頁加上一行，換成你自己的網站金鑰：

```html
<script src="https://call.juyue.tw/widget.js" data-site-key="pk_你的網站金鑰" async></script>
```

直接載入上面的網址即可，不用自己架設。Teambell 還沒開放申請，App 上架後就能取得網站金鑰。

### 設定

| 屬性 | 必填 | 說明 |
|---|---|---|
| `data-site-key` | 是 | 你的網站金鑰 |
| `data-label` | 否 | 通話按鈕上的文字 |

## 一通電話的過程

1. 網頁讀取按鈕的樣式設定，然後顯示按鈕。這時不會載入通話視窗，也不會要求麥克風。
2. 訪客按下按鈕，才打開通話視窗。
3. 填寫姓名與電話後開始通話。
4. 你的 Mac 和 iPhone 響鈴。沒有人接聽時，訪客可以留言。

## 隱私與安全

- 聲音經由中繼伺服器傳送，雙方看不到彼此的 IP 位址。
- 如果通話會錄音，開始之前就會告訴訪客。
- 網站金鑰本來就是公開的。瀏覽器只會在你登記過的網站打開通話視窗。
- 登入、權限與次數限制都由伺服器把關，這裡的檢查只是協助填寫。

發現安全問題？請看 [SECURITY.md](SECURITY.md)。

## 檔案

| 檔案 | 用途 |
|---|---|
| [`widget.js`](public/widget.js) | 通話按鈕，以及打開通話視窗 |
| [`embed.js`](public/embed.js) | 通話視窗：填寫資料、通話與留言 |
| [`embed.css`](public/embed.css) | 通話視窗的樣式 |
| [`recorder-worklet.js`](public/recorder-worklet.js) | 錄製語音留言 |

## 授權

原始碼依 [Business Source License 1.1](LICENSE) 公開。簡單來說：

- **可以**閱讀、研究、修改與測試，也可以搭配 Teambell 用在自己公司的網站。
- **不可以**用來做其他通話服務、販售，或放進你提供給別人的產品。
- 每個版本公開滿四年後，改為 MIT 授權。

實際條款以 LICENSE 檔案為準。需要商業授權，請來信 [services@juyue.tw](mailto:services@juyue.tw)。Teambell 的名稱與標誌屬於 JUYUE, LLC，不在授權範圍內。

© 2026 JUYUE, LLC
