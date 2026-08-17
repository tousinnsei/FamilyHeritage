'use strict';
const express = require('express');
const { db } = require('../db/connection');
const { userRank, canSeePerson, sanitizePerson } = require('../utils/helpers');
const router = express.Router();

// 全局组合搜索：关键词 + 可选筛选
router.get('/', (req, res) => {
  const { q, gen, char, branch_id, occupation_category, year_from, year_to } = req.query;
  const kw = (q || '').trim();
  const rank = userRank(req.user);
  const pWhere = ["p.status='approved'"];
  const pParams = [];
  if (kw) {
    pWhere.push('(p.name LIKE ? OR p.alias_name LIKE ? OR p.courtesy_name LIKE ? OR p.art_name LIKE ? OR p.bio LIKE ?)');
    const k = `%${kw}%`; pParams.push(k, k, k, k, k);
  }
  if (gen) { pWhere.push('p.generation_no=?'); pParams.push(Number(gen)); }
  if (char) { pWhere.push('p.generation_char=?'); pParams.push(char); }
  if (branch_id) { pWhere.push('p.branch_id=?'); pParams.push(Number(branch_id)); }
  if (occupation_category) { pWhere.push('p.occupation_category=?'); pParams.push(occupation_category); }
  if (year_from || year_to) {
    if (year_from) { pWhere.push('(p.birth_date >= ? OR p.death_date >= ?)'); pParams.push(`${year_from}-01-01`, `${year_from}-01-01`); }
    if (year_to) { pWhere.push('(p.birth_date <= ? OR p.death_date <= ?)'); pParams.push(`${year_to}-12-31`, `${year_to}-12-31`); }
  }
  const persons = db.prepare(`SELECT p.id, p.name, p.portrait, p.generation_no, p.generation_char, p.birth_date, p.death_date, p.is_alive, p.is_deceased,
    b.name AS branch_name, p.occupation, p.privacy, p.status, p.phone, p.id_card, p.address FROM persons p LEFT JOIN branches b ON b.id=p.branch_id
    WHERE ${pWhere.join(' AND ')} ORDER BY p.generation_no IS NULL, p.generation_no LIMIT 50`).all(...pParams)
    .filter((p) => canSeePerson(p, req.user)).map((p) => sanitizePerson(p, req.user));

  const esc = (k) => `%${k}%`;
  const items = {
    persons,
    events: [],
    locations: [],
    branches: [],
    photos: [],
    documents: [],
    stories: [],
    cemeteries: [],
    houses: [],
    sites: [],
    objects: [],
    oral_histories: [],
    generations: []
  };

  if (kw) {
    items.events = db.prepare(`SELECT id, title, event_year, event_date, event_type, event_place FROM family_events
      WHERE status='approved' AND (title LIKE ? OR description LIKE ? OR event_place LIKE ?) ORDER BY event_year IS NULL, event_year LIMIT 20`).all(esc(kw), esc(kw), esc(kw));
    items.locations = db.prepare(`SELECT id, name, category, address FROM locations WHERE status='approved' AND (name LIKE ? OR address LIKE ?) LIMIT 20`).all(esc(kw), esc(kw));
    items.branches = db.prepare(`SELECT id, name, description FROM branches WHERE name LIKE ? OR description LIKE ? LIMIT 10`).all(esc(kw), esc(kw));
    items.photos = db.prepare(`SELECT id, title, file_path, date FROM photos WHERE status='approved' AND (title LIKE ? OR description LIKE ?) LIMIT 30`).all(esc(kw), esc(kw));
    items.documents = db.prepare(`SELECT id, title, doc_type, doc_date FROM documents WHERE status='approved' AND (title LIKE ? OR description LIKE ?) LIMIT 20`).all(esc(kw), esc(kw));
    items.stories = db.prepare(`SELECT id, title, story_date, author FROM stories WHERE status='approved' AND (title LIKE ? OR content LIKE ?) LIMIT 20`).all(esc(kw), esc(kw));
    items.cemeteries = db.prepare(`SELECT c.id, c.name, c.area, c.plot, c.address, p.name AS person_name FROM cemeteries c LEFT JOIN persons p ON p.id=c.person_id
      WHERE c.status='approved' AND (c.name LIKE ? OR c.area LIKE ? OR c.plot LIKE ? OR c.address LIKE ?) LIMIT 20`).all(esc(kw), esc(kw), esc(kw), esc(kw));
    items.houses = db.prepare(`SELECT id, name, address FROM family_houses WHERE status='approved' AND (name LIKE ? OR address LIKE ?) LIMIT 10`).all(esc(kw), esc(kw));
    items.sites = db.prepare(`SELECT id, name, category, address FROM heritage_sites WHERE status='approved' AND (name LIKE ? OR address LIKE ? OR description LIKE ?) LIMIT 20`).all(esc(kw), esc(kw), esc(kw));
    items.objects = db.prepare(`SELECT id, name, category, holder FROM family_objects WHERE status='approved' AND (name LIKE ? OR history LIKE ? OR story LIKE ?) LIMIT 10`).all(esc(kw), esc(kw), esc(kw));
    items.oral_histories = db.prepare(`SELECT id, title, narrator_name, oral_date FROM oral_histories WHERE status='approved' AND (title LIKE ? OR summary LIKE ? OR transcript LIKE ?) LIMIT 10`).all(esc(kw), esc(kw), esc(kw));
    items.generations = db.prepare(`SELECT id, no, label, char FROM generations WHERE label LIKE ? OR char LIKE ? LIMIT 10`).all(esc(kw), esc(kw));
  }

  res.json(items);
});

module.exports = router;
