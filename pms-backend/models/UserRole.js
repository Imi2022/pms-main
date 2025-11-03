const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./userModel");
const Role = require("./Role");

const UserRole = sequelize.define("UserRole", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, references: { model: User, key: "id" }, allowNull: false },
    role_id: { type: DataTypes.INTEGER, references: { model: Role, key: "id" }, allowNull: false },
}, {
    tableName: "user_roles",
    timestamps: false
});

// Associations
User.belongsToMany(Role, { through: UserRole, foreignKey: "user_id" });
Role.belongsToMany(User, { through: UserRole, foreignKey: "role_id" });

module.exports = UserRole;