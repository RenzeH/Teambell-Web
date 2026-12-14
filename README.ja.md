<p align="center"><img src="assets/teambell.png" width="80" alt="Teambell"></p>

<h1 align="center">Teambell</h1>

<p align="center">サイトからの通話に、会社の誰でも出られる。</p>

<p align="center"><a href="https://juyue.tw/ja/products/call">製品ページ</a> · <a href="https://juyue.tw/ja/contact">お問い合わせ</a></p>

[English](README.md) · [繁體中文](README.zh-TW.md) · **日本語** · [Français](README.fr.md)

<img src="assets/teambell-hero.jpg" alt="Mac に表示された Teambell の着信と iPhone">

訪問者はワンクリックで、ブラウザからあなたの会社と話せます。番号の入力もインストールも不要です。チームは Mac や iPhone で応答します。

訪問者のブラウザで動くコードを、何をしているか確認できるように公開しています。サーバー、アプリ、管理画面は含まれていません。

## 使い方

ページに次の 1 行を追加し、ご自身のサイトキーに置き換えます。

```html
<script src="https://call.juyue.tw/widget.js" data-site-key="pk_サイトキー" async></script>
```

上記の URL から直接読み込んでください。ご自身で設置する必要はありません。Teambell はまだ申し込みを受け付けていません。サイトキーはアプリの公開後に取得できます。

### 設定

| 属性 | 必須 | 説明 |
|---|---|---|
| `data-site-key` | はい | サイトキー |
| `data-label` | いいえ | 通話ボタンの文字 |

## 通話の流れ

1. ページはボタンのスタイル設定を読み込み、ボタンを表示します。この時点では通話画面を読み込まず、マイクも要求しません。
2. 訪問者がボタンを押すと、通話画面が開きます。
3. 名前と電話番号を入力して通話を始めます。
4. Mac と iPhone が鳴ります。誰も出られないときは、伝言を残せます。

## プライバシーとセキュリティ

- 音声は中継サーバーを通るため、互いの IP アドレスは見えません。
- 通話を録音する場合は、開始前に訪問者へ知らせます。
- サイトキーは公開を前提としたものです。ブラウザは、登録済みのサイトでのみ通話画面を開きます。
- ログイン、権限、回数の制限はサーバーで管理します。このコードの確認は入力を助けるためのものです。

脆弱性を見つけた場合は、[SECURITY.md](SECURITY.md) をご覧ください。

## ファイル

| ファイル | 役割 |
|---|---|
| [`widget.js`](public/widget.js) | 通話ボタンと、通話画面を開く処理 |
| [`embed.js`](public/embed.js) | 通話画面：入力、通話、伝言 |
| [`embed.css`](public/embed.css) | 通話画面のスタイル |
| [`recorder-worklet.js`](public/recorder-worklet.js) | 音声メッセージの録音 |

## ライセンス

ソースコードは [Business Source License 1.1](LICENSE) で公開しています。要点は次のとおりです。

- **できること**：閲覧、研究、変更、テスト。Teambell と組み合わせた自社サイトでの利用。
- **できないこと**：ほかの通話サービスへの利用、販売、他者に提供する製品への組み込み。
- 各バージョンは、公開から 4 年後に MIT ライセンスへ移行します。

正式な条件は LICENSE ファイルに従います。商用ライセンスは [services@juyue.tw](mailto:services@juyue.tw) までご連絡ください。Teambell の名称とロゴは JUYUE, LLC に帰属し、ライセンスの対象外です。

© 2026 JUYUE, LLC
