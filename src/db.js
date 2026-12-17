// База данных: ORM Sequelize + SQLite (практическая №9, домашнее задание №1)
const path = require('path');
const fs = require('fs');
const { Sequelize, DataTypes } = require('sequelize');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const sequelize = new Sequelize({ dialect: 'sqlite', storage: path.join(dataDir, 'cinemood.sqlite'), logging: false });

// Каждый раз новый объект: Sequelize дописывает в описание поля имя колонки
const str = () => ({ type: DataTypes.STRING, allowNull: false });
const int = () => ({ type: DataTypes.INTEGER, allowNull: false });

const User = sequelize.define('user', {
  login: { ...str(), unique: true },
  password: str(), // хранится только bcrypt-хэш
  email: str(),
  isAdmin: { type: DataTypes.BOOLEAN, defaultValue: false }
});
const Message = sequelize.define('message', { text: { type: DataTypes.TEXT, allowNull: false } });
const Movie = sequelize.define('movie', {
  title: str(), original: DataTypes.STRING, year: int(), duration: int(),
  genres: str(),            // коды жанров через запятую
  description: { type: DataTypes.TEXT, allowNull: false },
  source: str(),            // 'archive' или 'youtube'
  videoId: str(),
  language: str(), tags: DataTypes.STRING, poster: DataTypes.STRING
});
const Rating = sequelize.define('rating', { stars: int(), review: DataTypes.TEXT },
  { indexes: [{ unique: true, fields: ['userId', 'movieId'] }] });
const Mark = sequelize.define('mark', { status: str() },  // 'want' | 'watched'
  { indexes: [{ unique: true, fields: ['userId', 'movieId'] }] });
const Room = sequelize.define('room', { code: { ...str(), unique: true }, title: str(), movieIds: str() });
const Vote = sequelize.define('vote', { name: str(), mood: DataTypes.STRING, movieId: int() },
  { indexes: [{ unique: true, fields: ['roomId', 'name'] }] });

User.hasMany(Message, { onDelete: 'CASCADE' });
Message.belongsTo(User);
for (const M of [Rating, Mark]) {
  User.hasMany(M, { onDelete: 'CASCADE' }); M.belongsTo(User);
  Movie.hasMany(M, { onDelete: 'CASCADE' }); M.belongsTo(Movie);
}
Room.hasMany(Vote, { onDelete: 'CASCADE' });
Vote.belongsTo(Room);

// Сессии входа хранятся в базе, чтобы не пропадать при перезапуске сервера
const Session = sequelize.define('session', {
  sid: { type: DataTypes.STRING, primaryKey: true },
  data: { type: DataTypes.TEXT, allowNull: false },
  expires: { type: DataTypes.BIGINT, allowNull: false }
}, { timestamps: false });

module.exports = { sequelize, dataDir, Session, User, Message, Movie, Rating, Mark, Room, Vote };
