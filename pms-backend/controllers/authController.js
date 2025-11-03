const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

exports.login = async(req, res) => {
    const { email, password } = req.body;

    try {
        // 1️⃣ Find user
        const userResult = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        const user = userResult.rows[0];
        if (!user) return res.status(404).json({ message: "User not found" });

        // 2️⃣ Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid password" });

        // 3️⃣ Fetch global roles
        const rolesResult = await pool.query(
            `SELECT r.role_name
       FROM roles r
       JOIN user_roles ur ON ur.role_id = r.id
       WHERE ur.user_id = $1`, [user.id]
        );
        const roleNames = rolesResult.rows.map(r => r.role_name);

        // 4️⃣ Fetch global permissions (through roles)
        const permissionsResult = await pool.query(
            `SELECT DISTINCT p.permission_name
       FROM permissions p
       JOIN role_permissions rp ON rp.permission_id = p.id
       JOIN user_roles ur ON ur.role_id = rp.role_id
       WHERE ur.user_id = $1`, [user.id]
        );
        const permissions = permissionsResult.rows.map(p => p.permission_name);

        // 5️⃣ Fetch project-specific roles and permissions
        const projectRolesResult = await pool.query(
            `SELECT pr.project_id, pr.title AS project_name,
              r.role_name,
              COALESCE(
                json_agg(p.permission_name) FILTER (WHERE p.permission_name IS NOT NULL),
                '[]'
              ) AS permissions
       FROM project_user_roles pur
       JOIN projects pr ON pr.project_id = pur.project_id
       JOIN roles r ON r.id = pur.role_id
       LEFT JOIN role_permissions rp ON rp.role_id = r.id
       LEFT JOIN permissions p ON p.id = rp.permission_id
       WHERE pur.user_id = $1
       GROUP BY pr.project_id, pr.title, r.role_name`, [user.id]
        );

        const project_roles = projectRolesResult.rows.map(pr => ({
            project_id: pr.project_id,
            project_name: pr.project_name,
            role_name: pr.role_name,
            permissions: pr.permissions,
        }));

        // 6️⃣ Generate JWT
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });

        // 7️⃣ Send response
        res.status(200).json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                roles: roleNames,
                permissions,
                project_roles,
            },
        });
    } catch (err) {
        console.error("Login Error:", err);
        if (process.env.NODE_ENV === "development") {
            res.status(500).json({ message: err.message, stack: err.stack });
        } else {
            res.status(500).json({ message: "Server error" });
        }
    }
};