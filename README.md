# ベイ対戦スコア

ベイブレードXの1対1を記録する非公式ブラウザツール。ログイン不要。左右の名前と対戦履歴（再戦時に直前40件まで）は開いたブラウザだけに保存し、外部送信しません。

## 遊び方

1. 必要なら左右の名前を入れ、GOシュートを押す。3・2・1・ゴーシュートの音声と画面表示が出ます。チェックを外すと無音になります。
2. 勝った側の決まり手を1回押すと加点。スピン1点、オーバー2点、バースト2点、エクストリーム3点。4点以上になった側が勝者。
3. やり直しは加点なし。誤入力は「1つ戻す」。勝敗後は「再戦」で対戦を履歴に残し、名前はそのまま。
4. 「ジャッジ補助」は公式上の反則点が確定した時にだけ得点側に1点を記録します。アプリは反則の種類・回数や同時発生、試合の決まり手を自動判定しません。

[タカラトミー公式レギュレーション（PDF）](https://beyblade.takaratomy.co.jp/beyblade-x/_image/regulation.pdf) ／ [公式・はじめての方へ](https://beyblade.takaratomy.co.jp/beyblade-x/guide/)。大会の特別ルールがある場合は当日の案内を優先してください。3on3など大会固有の進行には未対応です。公式ロゴ・公式SEは使っていません。音声：VOICEVOX:ずんだもん。

## 開発

- `python3 -m http.server 8080` で起動。GitHub Pagesは `master` の `/`。
- `node --test engine.test.mjs` でルール計算をテスト。
- countdown.mp3 は合成したオリジナルの掛け声。再生成する場合は `python make_count_voice.py /path/to/local-voicevox-assets`。VOICEVOX CORE 0.17.2、VVM 0.17.1、辞書 1.11、VOICEVOX ONNX Runtime 1.17.3 と FFmpeg を使用。
- 次候補は [ROADMAP.md](ROADMAP.md)。
