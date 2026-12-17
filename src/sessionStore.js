// Хранилище сессий в SQLite: вход не слетает после перезапуска сервера
const session = require('express-session');
const { Session } = require('./db');

class SqliteStore extends session.Store {
  get(sid, cb) {
    Session.findByPk(sid).then(row => {
      if (!row) return cb(null, null);
      if (+row.expires < Date.now()) return Session.destroy({ where: { sid } }).then(() => cb(null, null), cb);
      cb(null, JSON.parse(row.data));
    }).catch(cb);
  }
  set(sid, sess, cb) {
    const exp = sess.cookie && sess.cookie.expires ? new Date(sess.cookie.expires).getTime() : Date.now() + 7 * 864e5;
    Session.upsert({ sid, data: JSON.stringify(sess), expires: exp }).then(() => cb && cb(null), e => cb && cb(e));
  }
  touch(sid, sess, cb) { this.set(sid, sess, cb); }
  destroy(sid, cb) { Session.destroy({ where: { sid } }).then(() => cb && cb(null), e => cb && cb(e)); }
}
module.exports = SqliteStore;
