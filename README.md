# New Tab Redirect (Minimal)

新しいタブを開いたときに、指定した URL またはローカル HTML へリダイレクトする最小権限の Chrome 拡張機能

## 特徴

- 必須権限は `storage` のみ (`host_permissions`、外部通信、コンテンツスクリプトなし)
- `https:` / `http:` / `file:` / `chrome:` / `about:blank` のみ許可し、`javascript:` や `data:` を遮断
- Windows のローカルパス (`C:\...`) を自動で `file:///` 形式へ変換

## 導入手順

1. Chrome で `chrome://extensions/` を開く
2. 右上の「デベロッパー モード」を有効にする
3. 「パッケージ化されていない拡張機能を読み込む」からこのフォルダを選択する
4. 拡張機能の「拡張機能のオプション」からリダイレクト先 URL を設定する
   - ローカル HTML (`file:///...`) を使う場合は、拡張機能の詳細画面で「ファイルの URL へのアクセスを許可する」も有効にする

## ファイル構造

- `manifest.json`: 拡張機能の設定と権限 (`storage` のみ) の定義
- `newtab.html`: 新しいタブの置換ページ (未設定時・エラー時のみ案内を表示)
- `newtab.js`: 保存済み URL の検証とリダイレクト実行処理
- `options.html`: リダイレクト先 URL と遷移方法を設定するオプション画面
- `options.js`: 設定の読み込み・検証・保存処理
- `url-utils.js`: URL の正規化と許可スキームの検証を行う共通モジュール
- `styles.css`: `newtab.html` と `options.html` の共通スタイルシート
- `icons/`: 拡張機能アイコン (`icon16.png`、`icon48.png`、`icon128.png`)
