import { api } from "../api.js";

// GET /users/details -> 200 user { firstName, lastName, email, mobileNo, isAdmin, ... } | 404 { message }
// The password field comes back as an empty string; nothing here or in the pages uses it.
export async function getDetails() {
    const { data } = await api.get("/users/details");
    return data;
}

// PATCH /users/update-password { newPassword } -> 200 { message: "Password reset successfully" }
// | 400 { message: "Password must be at least 8 characters long" }
export async function updatePassword(newPassword) {
    const { data } = await api.patch("/users/update-password", { newPassword });
    return data;
}

// PATCH /users/:id/set-as-admin (admin, no body) -> 200 { message: "User updated as admin successfully" }
// or { message: "User is already an admin" } | 400 { message: "Invalid user ID" } | 404 { message: "User not found" }
// Only the message is returned: the server's `user` carries the password hash.
export async function setAsAdmin(id) {
    const { data } = await api.patch(`/users/${encodeURIComponent(id)}/set-as-admin`);
    return { message: data.message };
}
