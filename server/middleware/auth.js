'use strict';
const jwt = require('jsonwebtoken');
const config = require('../config');
const { ROLE_RANK } = require('../utils/helpers');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (token) {
    try {
      req.user = jwt.verify(token, config.JWT_SECRET);
    } catch (e) {
      req.user = null;
    }
  }
  req.user = req.user || { role_code: 'guest', id: null };
  next();
}

function requireAuth(req, res, next) {
  if (!req.user || !req.user.id) return res.status(401).json({ error: '请先登录' });
  next();
}

/** 需要最低角色级别：guest=0 family_member=1 editor=2 family_admin=3 super_admin=4 */
function requireRole(minRank) {
  return (req, res, next) => {
    const rank = ROLE_RANK[req.user.role_code] || 0;
    if (rank < minRank) return res.status(403).json({ error: '没有权限执行此操作' });
    next();
  };
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, display_name: user.display_name, role_code: user.role_code },
    config.JWT_SECRET,
    { expiresIn: config.JWT_EXPIRES }
  );
}

module.exports = { auth, requireAuth, requireRole, signToken };
