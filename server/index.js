'use strict';
const express = require('express');
const path = require('path');
const fs = require('fs');
const config = require('./config');
const { auth } = require('./middleware/auth');
const { db } = require('./db/connection');

const app = express();

app.disable('x-powered-by');
app.use(require('cors')());
app.use(express.json({ limit: '20mb' }));
app.use(auth);

// 静态上传文件
app.use('/uploads', express.static(config.STORAGE_DIR, { maxAge: '7d', index: false }));

// API 路由
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/me'));
app.use('/api', require('./routes/invites'));
app.use('/api/config', require('./routes/config'));
app.use('/api/persons', require('./routes/persons'));
app.use('/api', require('./routes/family'));
app.use('/api/events', require('./routes/events'));
app.use('/api', require('./routes/places'));
app.use('/api', require('./routes/media'));
app.use('/api', require('./routes/stories'));
app.use('/api', require('./routes/memorials'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/search', require('./routes/search'));
app.use('/api', require('./routes/import-export'));
app.use('/api/admin', require('./routes/admin'));

// 健康检查
app.get('/api/health', (req, res) => {
  const t = db.prepare('SELECT COUNT(*) c FROM persons').get();
  res.json({ ok: true, time: new Date().toISOString(), persons: t.c });
});

// 生产环境：托管前端构建产物
const dist = path.join(__dirname, 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// 404
app.use('/api', (req, res) => res.status(404).json({ error: '接口不存在' }));

// 错误处理
app.use((err, req, res, next) => {
  console.error('[error]', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || '服务器内部错误' });
});

app.listen(config.PORT, config.HOST, () => {
  console.log(`[server] 家族历史纪念馆后端已启动: http://localhost:${config.PORT}`);
  console.log(`[server] 数据库: ${config.DB_PATH}`);
});
