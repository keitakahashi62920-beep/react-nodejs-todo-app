import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { closePool } from './db';
import { query, execute } from './db';
import todoRoutes from './routes/todo';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth';
import {verifyToken} from './jwt';
import path from 'path';

// 型をインポートする
import type { Request, Response } from 'express';

// .envファイルを読み込む
dotenv.config();

// 環境変数からポート番号を取得する
const port = Number(process.env.PORT) || 3000;

const frontUrl = process.env.FRONT_URL ?? 'http://localhost:5173';  // フロントエンドのURLを指定する

// Webサーバーの土台を作成する
const app = express();

// CORSの設定を行う
app.use(cors({
  origin: frontUrl,  // 許可するオリジンを指定する
  methods: ['GET','POST','PUT','DELETE'],                  // 許可するHTTPメソッド
  credentials:true
}));

app.use(express.json());  // JSON形式のリクエストボディをパースするミドルウェア
app.use(cookieParser());

app.use('/api/todos', verifyToken, todoRoutes);  // ToDo関連のルートを登録する

app.use('/api/auth', authRoutes);

if(process.env.NODE_ENV === 'production'){
  const staticDir = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(staticDir));
  app.get('/{*splat}', (_,res) => {
    res.sendFile(path.join(staticDir, 'index.html'));
  });
}

// 定義したルート以外へのアクセスに対する処理（404 Not Found）
app.use((req: Request, res: Response) => {
  res.status(404).set('Content-Type', 'text/html; charset=utf-8');
  res.send('<h1>ページが見つかりませんでした。</h1>');
});

// アプリ終了時にDB接続プールを安全に破棄する
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(signal => {
  process.on(signal, async () => {
    console.log(`\n${signal}を受信。アプリケーションの終了処理中...`);
    await closePool();
    process.exit();
  });
});

// Webサーバーを起動し、指定したポートへのリクエストを待機する
app.listen(port, () => {
  console.log(`Webサーバーが起動しました。`);
});