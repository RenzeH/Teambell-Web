# Teambell 網頁通話

訪客在你的網站按一下，就能和你的公司通話或留言。這裡是訪客瀏覽器裡執行的程式，公開讓你確認它做了什麼。

產品介紹：https://juyue.tw/products/call

## 使用

在網頁加一行，換成你自己的網站金鑰：

```html
<script src="https://call.juyue.tw/widget.js" data-site-key="pk_你的金鑰" async></script>
```

請直接載入上面的網址，不用自己架設。`data-label` 可以改按鈕文字。

## 檔案

| 檔案 | 用途 |
|---|---|
| `public/widget.js` | 在你的網頁放上通話按鈕，按下後才打開通話視窗 |
| `public/embed.js` | 通話視窗：填寫資料、通話、留言 |
| `public/embed.css` | 通話視窗的樣式 |
| `public/recorder-worklet.js` | 錄語音留言 |

## 隱私與安全

- 按下按鈕之前，不會載入通話視窗，也不會要求麥克風。
- 通話只走中繼伺服器，雙方看不到彼此的 IP。
- 會錄音的通話，開始之前就會說明。
- 網站金鑰（`pk_` 開頭）本來就是公開的；瀏覽器只允許你登記過的網站嵌入通話視窗。
- 登入、權限與次數限制都由伺服器判斷，這裡的檢查只是方便填寫。

伺服器、App 與主控台的程式不在這裡。

## 授權

原始碼公開，採 Business Source License 1.1（見 `LICENSE`）。

- 可以：閱讀、研究、修改測試；搭配 Teambell 用在自己公司的網站。
- 不可以：拿去做別的通話服務、販售，或放進你提供給別人的產品。需要的話請聯絡 hello@juyue.tw。
- 每個版本公開滿四年後轉為 MIT。

Teambell 的名稱與標誌屬於 JUYUE, LLC，不在授權範圍內。安全問題請看 `SECURITY.md`。
