// Общие помощники для маршрутов
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status });
const requireUser = (req, res, next) => (req.user ? next() : next(fail(401, 'Сначала войдите или зарегистрируйтесь.')));
const requireAdmin = (req, res, next) => (req.user && req.user.isAdmin ? next() : next(fail(403, 'Доступно только администратору.')));
// Строка из тела запроса: обрезаем пробелы и проверяем длину
function text(value, name, min, max) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < min || s.length > max) throw fail(400, `${name}: от ${min} до ${max} символов.`);
  return s;
}
module.exports = { wrap, fail, requireUser, requireAdmin, text };
