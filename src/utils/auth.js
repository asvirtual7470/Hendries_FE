// Simple client-side authentication utilities
// NOTE: This is for demo purposes only. Use proper backend auth in production.
import axios from "axios";
// Hash password using Web Crypto API
export async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
}

// Get all registered users
export function getAllUsers() {
  const users = localStorage.getItem("registeredUsers");
  return users ? JSON.parse(users) : {};
}

// Check if email already exists
export function emailExists(email) {
  const users = getAllUsers();
  return email.toLowerCase() in users;
}

// Register new user
export async function registerUser(email, password, profileData) {
  try {
    const response = await axios.post(`/${role}/signup`, {
      email,
      password,
      ...profileData
    });

    // Return the response data
    return response.data;
  } catch (error) {
    // Extract error message from API response
    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error.message ||
      "Login failed. Please check your credentials.";
    throw new Error(errorMessage);
  }
  //   const normalizedEmail = email.toLowerCase();

  //   // Check if user already exists
  //   if (emailExists(normalizedEmail)) {
  //     throw new Error(
  //       "An account with this email already exists. Please login instead.",
  //     );
  //   }

  //   const users = getAllUsers();
  //   const passwordHash = await hashPassword(password);

  //   // Store user with hashed password and profile
  //   users[normalizedEmail] = {
  //     passwordHash,
  //     profile: profileData,
  //     createdAt: new Date().toISOString(),
  //   };

  //   localStorage.setItem("registeredUsers", JSON.stringify(users));
  //   return true;
}

// Authenticate user
export async function authenticateUser(email, password, role) {
  try {
    const response = await axios.post("/auth/login", {
      email,
      password,
      role: role.toUpperCase(),
    });

    // Return the response data
    localStorage.setItem("user", JSON.stringify(response.data.data));
    return response.data.data;
  } catch (error) {
    // Extract error message from API response
    const errorMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error.message ||
      "Login failed. Please check your credentials.";
    throw new Error(errorMessage);
  }
}

// Get user profile by email
export function getUserProfile(email) {
  const normalizedEmail = email.toLowerCase();
  const users = getAllUsers();

  if (!users[normalizedEmail]) {
    return null;
  }

  return users[normalizedEmail].profile;
}

// Update user profile
export function updateUserProfile(email, profileData) {
  const normalizedEmail = email.toLowerCase();
  const users = getAllUsers();

  if (!users[normalizedEmail]) {
    throw new Error("User not found.");
  }

  users[normalizedEmail].profile = {
    ...users[normalizedEmail].profile,
    ...profileData,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem("registeredUsers", JSON.stringify(users));
  return true;
}

// Delete user account (for testing/cleanup)
export function deleteUser(email) {
  const normalizedEmail = email.toLowerCase();
  const users = getAllUsers();

  if (users[normalizedEmail]) {
    delete users[normalizedEmail];
    localStorage.setItem("registeredUsers", JSON.stringify(users));
    return true;
  }

  return false;
}
