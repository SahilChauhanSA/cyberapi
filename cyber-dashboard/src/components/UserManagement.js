import { useEffect, useState } from "react";
import axios from "axios";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const response =
        await axios.get(
          "http://localhost:8000/users",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setUsers(response.data);

    } catch (error) {

      console.error(
        "Error loading users:",
        error
      );

    } finally {

      setLoading(false);

    }

  };

  const deleteUser = async (
    id
  ) => {

    const confirmDelete =
      window.confirm(
        "Delete this user?"
      );

    if (!confirmDelete) return;

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      await axios.delete(
        `http://localhost:8000/users/${id}`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setUsers(
        users.filter(
          user => user.id !== id
        )
      );

    } catch (error) {

      console.error(error);

    }

  };

  return (

    <div
      className="glass-card"
      style={{
        marginTop: "40px",
        padding: "25px",
        borderRadius: "20px"
      }}
    >

      {/* Header */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems:
            "center",
          marginBottom: "25px"
        }}
      >

        <div>

          <h2
            style={{
              margin: 0,
              color: "#00E5FF"
            }}
          >
            👥 User Management
          </h2>

          <small
            style={{
              color: "#94a3b8"
            }}
          >
            Manage dashboard users
          </small>

        </div>

        <div
          style={{
            background:
              "rgba(0,229,255,0.1)",
            color: "#00E5FF",
            padding:
              "10px 18px",
            borderRadius: "12px",
            fontWeight:
              "bold"
          }}
        >
          Total Users:
          {" "}
          {users.length}
        </div>

      </div>

      {loading ? (

        <div
          style={{
            textAlign: "center",
            padding: "30px",
            color: "#94a3b8"
          }}
        >
          Loading users...
        </div>

      ) : (

        <div
          style={{
            overflowX: "auto"
          }}
        >

          <table
            className="cyber-table"
            style={{
              width: "100%"
            }}
          >

            <thead>

              <tr>

                <th>ID</th>

                <th>Username</th>

                <th>Role</th>

                <th>Actions</th>

              </tr>

            </thead>

            <tbody>

              {users.length === 0 ? (

                <tr>

                  <td
                    colSpan="4"
                    style={{
                      textAlign:
                        "center",
                      padding:
                        "30px"
                    }}
                  >
                    No users found
                  </td>

                </tr>

              ) : (

                users.map(
                  (user) => (

                    <tr
                      key={user.id}
                    >

                      <td>
                        #{user.id}
                      </td>

                      <td>
                        👤
                        {" "}
                        {user.username}
                      </td>

                      <td>

                        <span
                          style={{
                            padding:
                              "6px 12px",
                            borderRadius:
                              "20px",
                            fontWeight:
                              "bold",
                            background:
                              user.role ===
                              "admin"
                                ? "rgba(239,68,68,0.15)"
                                : "rgba(34,197,94,0.15)",
                            color:
                              user.role ===
                              "admin"
                                ? "#ef4444"
                                : "#22c55e"
                          }}
                        >
                          {user.role}
                        </span>

                      </td>

                      <td>

                        <button
                          onClick={() =>
                            deleteUser(
                              user.id
                            )
                          }
                          style={{
                            background:
                              "#dc2626",
                            color:
                              "#fff",
                            border:
                              "none",
                            padding:
                              "8px 14px",
                            borderRadius:
                              "8px",
                            cursor:
                              "pointer",
                            fontWeight:
                              "bold"
                          }}
                        >
                          🗑 Delete
                        </button>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );

}

export default UserManagement;