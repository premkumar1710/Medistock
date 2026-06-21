const { Sequelize } = require('sequelize');
const config = require('./config');

let sequelize;

if (config.DATABASE_URL) {
  console.log('Connecting to PostgreSQL database...');
  sequelize = new Sequelize(config.DATABASE_URL, {
    dialect: 'postgres',
    protocol: 'postgres',
    logging: false, // Set to console.log to see SQL queries
    dialectOptions: {
      ssl: config.NODE_ENV === 'production' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    }
  });
} else {
  console.log('No DATABASE_URL found. Falling back to SQLite...');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './medistock.sqlite',
    logging: false // Set to console.log to see SQL queries
  });
}

module.exports = sequelize;
