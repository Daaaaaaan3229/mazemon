# Mazemon • 星渡り牧場

[設計室をブラウザで開く](https://mazemon.daoxn.workers.dev/design/) · 表のセル編集、Markdown編集、差分表示、端末内保存。GitHubへの反映は「書き出す」から手動でコミット。

[まぜもん 設計書一覧・決めること](docs/README.md)

Discordチャットで探索回収と協力レイド、Activityで配合・編成・ツリー。通常ブラウザでは独立した体験版。再読み込みでリセットします。

## Cloudflare Workers
GitHub から main を接続。ビルドは npm run build、デプロイは npx wrangler deploy。ルートは既定のまま。Node.js 22.13 以上を使用。

1. Wrangler が D1 を自動作成します。デプロイ後、Bindings で DB の接続を確認。
2. Production に APP_ID、GUILD_ID、CHANNEL_ID を文字列で設定。CLIENT_SECRET と BOT_TOKEN、ランダムな長い SETUP_KEY は Secret で登録。署名検証には cloud.mjs の公開鍵を使用。別アプリではその公開鍵に置換する。プレビューには設定しない。再デプロイする。
3. Discord Developer Portal の Interactions Endpoint URL に https://公開ホスト/interactions を設定。Activity の URL Mappings は / を公開ホスト名に割り当て、有効化。OAuth2 Redirects に https://アプリID.discordsays.com を追加。必要ならテスターを招待。
4. bot と applications.commands で試験サーバーに追加。https://公開ホスト/setup で SETUP_KEY を入力し /ranch を登録。成功後は BOT_TOKEN と SETUP_KEY を削除して再デプロイ可能。
5. 管理者が指定チャンネルで /ranch を実行。参加者はマイページを開いてから配合・編成へ。

小人数向け試験版。D1にDiscordユーザーIDと進行状況を保存。脱退後の在籍再確認は未対応。秘密情報をGitに保存しないこと。
ローカル検証は npm ci、npm test、npm run build の順。
