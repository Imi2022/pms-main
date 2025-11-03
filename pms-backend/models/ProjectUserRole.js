const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./userModel");
const Role = require("./Role");
const Project = require("./projectModel");

const ProjectUserRole = sequelize.define("ProjectUserRole", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    project_id: { type: DataTypes.INTEGER, references: { model: Project, key: "project_id" }, allowNull: false },
    user_id: { type: DataTypes.INTEGER, references: { model: User, key: "id" }, allowNull: false },
    role_id: { type: DataTypes.INTEGER, references: { model: Role, key: "id" }, allowNull: false },
}, {
    tableName: "project_user_roles",
    timestamps: false
});

// Associations
User.belongsToMany(Project, { through: ProjectUserRole, foreignKey: "user_id" });
Project.belongsToMany(User, { through: ProjectUserRole, foreignKey: "project_id" });
Role.hasMany(ProjectUserRole, { foreignKey: "role_id" });
ProjectUserRole.belongsTo(Role, { foreignKey: "role_id" });

module.exports = ProjectUserRole;