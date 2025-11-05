// In a real-world application, never store passwords in plain text.
// This is a simplified simulation for demonstration purposes.

const USERS_KEY = 'cv_analyzer_users';
const SESSION_KEY = 'cv_analyzer_session';

const getUsers = (): Record<string, string> => {
    try {
        const users = localStorage.getItem(USERS_KEY);
        return users ? JSON.parse(users) : {};
    } catch (e) {
        console.error("Failed to parse users from localStorage", e);
        return {};
    }
};

const saveUsers = (users: Record<string, string>): void => {
    try {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (e) {
        console.error("Failed to save users to localStorage", e);
    }
};

export const register = async (username: string, password: string): Promise<boolean> => {
    const users = getUsers();
    if (users[username]) {
        throw new Error("User already exists");
    }
    // WARNING: Storing plain text passwords is insecure. Use hashing in a real app.
    users[username] = password; 
    saveUsers(users);
    return true;
};

export const login = async (username: string, password: string): Promise<boolean> => {
    const users = getUsers();
    if (!users[username] || users[username] !== password) {
        throw new Error("Invalid username or password");
    }
    try {
      sessionStorage.setItem(SESSION_KEY, username);
    } catch (e) {
      console.error("Failed to set session storage", e);
      throw new Error("Could not start session. Is storage enabled?");
    }
    return true;
};

export const logout = (): void => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {
      console.error("Failed to remove session from sessionStorage", e);
    }
};

export const getCurrentUser = (): string | null => {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch (e) {
      console.error("Failed to get session from sessionStorage", e);
      return null;
    }
};
