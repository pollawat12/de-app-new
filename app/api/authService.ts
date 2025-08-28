import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

export const API_URL = Constants.expoConfig?.extra?.API_URL || "";
export const Token = Constants.expoConfig?.extra?.Jwt_Token || "";

export interface User {
  ID: string | number;
  user_login: string;
  user_email: string;
  display_name: string;
  nickname?: string;
  first_name?: string;
  last_name?: string;
  description?: string;
  user_role?: string;
  instructor_status?: string;
  profile_image_id?: string;
  auth_source: "local" | "ldap" | "google" | "sso";
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

export interface LogoutResponse {
  success: boolean;
  error?: string;
}

/**
 * Universal login function supporting local, ldap, and sso
 */
export const loginUser = async (
  identifier: string,
  password: string,
  authSource: "local" | "ldap" | "sso" = "local"
): Promise<LoginResponse> => {
  try {
    if (!identifier || !password) {
      return {
        success: false,
        error: "กรุณากรอกชื่อผู้ใช้/อีเมลและรหัสผ่าน",
      };
    }

    const isEmail = identifier.includes("@");

    const body: any = {
      password,
      authSource,
    };

    if (isEmail) {
      body.email = identifier;
      if (authSource === "local" || !authSource) {
        body.authSource = "local";
      }
    } else {
      body.username = identifier;
      if (authSource === "ldap" || !authSource) {
        body.authSource = "ldap";
      }
    }

    const response = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${Token}`,
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let data;

    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      console.error("Failed to parse response as JSON:", text);
      throw new Error("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
    }

    if (!response.ok) {
      throw new Error(data.message || data.error || "เข้าสู่ระบบล้มเหลว");
    }

    await AsyncStorage.setItem("authToken", data.token);
    await AsyncStorage.setItem("user", JSON.stringify(data.user));
    await AsyncStorage.setItem("authSource", data.user.auth_source);

    return {
      success: true,
      user: data.user,
      token: data.token,
    };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

type AppleCredentials = {
  user: string;
  email?: string;
  displayName?: string;
}


export const signInWithApple = async (credentials: AppleCredentials) => {
  try {
    const response = await fetch(`${API_URL}/users/apple`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${Token}`,
      },
      body: JSON.stringify(credentials),
    });
    
    const text = await response.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      console.error("Failed to parse response as JSON:", text);
      throw new Error("Failed to parse response");
    }
    
    if (!response.ok) {
      throw new Error(data.message || data.error || "Failed to sign in with Apple");
    }
    
    // บันทึกข้อมูลการเข้าสู่ระบบ
    await AsyncStorage.setItem("authToken", data.token);
    await AsyncStorage.setItem("user", JSON.stringify(data.user));
    await AsyncStorage.setItem("authSource", data.user.auth_source);
    
    // บันทึก Apple identifier เพื่อใช้ในครั้งต่อไป
    // await AsyncStorage.setItem("appleIdentifier", credentials.user);
    
    return {
      success: true,
      user: data.user,
      token: data.token,
    };
  } catch (error) {
    console.error("Sign in with Apple error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};

export const logoutUser = async (): Promise<LogoutResponse> => {
  try {
    await AsyncStorage.removeItem("authToken");
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("authSource");
    await AsyncStorage.removeItem("appleIdentifier"); // เพิ่มการลบ Apple Identifier

    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to logout",
    };
  }
};

export const isUserLoggedIn = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem("authToken");
    return !!token;
  } catch (error) {
    return false;
  }
};

export const getAuthSource = async (): Promise<
  "local" | "ldap" | "google" | "apple" | "sso" | null
> => {
  try {
    const authSource = await AsyncStorage.getItem("authSource");
    return authSource as "local" | "ldap" | "google" | "apple" | "sso" | null;
  } catch (error) {
    console.error("Error getting auth source:", error);
    return null;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const userJson = await AsyncStorage.getItem("user");
    if (!userJson) return null;

    return JSON.parse(userJson) as User;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
};

export const getAuthToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem("authToken");
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
};

export const checkAuthStatus = async (): Promise<{
  authenticated: boolean;
  auth_source?: string;
  user?: any;
}> => {
  try {
    const token = await getAuthToken();

    if (!token) {
      return { authenticated: false };
    }

    return { authenticated: true };

    const response = await fetch(`${API_URL}/users/auth/status`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    let data;

    try {
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      console.error("Failed to parse response as JSON:", text);
      return { authenticated: false };
    }

    return data;
  } catch (error) {
    console.error("Auth status check error:", error);
    return { authenticated: false };
  }
};

export const deleteMyAccount = async (
  password: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const user = await getCurrentUser();
    const authSource = await getAuthSource();

    if (!user) {
      return { success: false, error: "User not found" };
    }

    const response = await fetch(`${API_URL}/users/me`, {
      method: "PUT",
      body: JSON.stringify({
        userId: user.ID,
        password: password,
        auth_source: authSource,
      }),
      headers: {
        "Content-Type": "application/json",
        Authorization: `${Token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Delete account API error:", errorText);
      throw new Error("Failed to delete account");
    }

    return { success: true };
  } catch (error) {
    console.error("Delete account error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
};
