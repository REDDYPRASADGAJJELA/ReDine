
import api from "./api";
export const registerUser = async (userData) => {
  try {
    const response = await api.post("/auth/register", {
      name: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      password: userData.password,
      role: userData.role,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const loginUser = async (email, password) => {
  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { access_token, user } = response.data;

    // Save ReDine JWT token
    if (access_token) {
      localStorage.setItem("token", access_token);
    }

    // Save logged-in user
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};
export const firebaseLogin = async (idToken) => {
  try {
    const response = await api.post("/auth/firebase", {
      id_token: idToken,
    });

    const { access_token, user } = response.data;

    // Save ReDine JWT token
    if (access_token) {
      localStorage.setItem("token", access_token);
    }

    // Save logged-in user
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const firebaseRegister = async ({
  idToken,
  phone,
  role,
}) => {
  try {
    const response = await api.post("/auth/firebase/register", {
      id_token: idToken,
      phone,
      role,
    });

    const { access_token, user } = response.data;

    // Save ReDine JWT token
    if (access_token) {
      localStorage.setItem("token", access_token);
    }

    // Save ReDine user
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    }

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};


export const getToken = () => {
  return localStorage.getItem("token");
};


export const getLoggedInUser = () => {
  const user = localStorage.getItem("user");

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch (error) {
    console.error("Failed to parse stored user:", error);
    return null;
  }
};


export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};


export const getProfile = async () => {
  try {
    const response = await api.get("/users/me");

    // Update stored user information
    localStorage.setItem(
      "user",
      JSON.stringify(response.data)
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateProfile = async (profileData) => {
  try {
    const response = await api.put("/users/me", profileData);

    // Update stored user information
    localStorage.setItem(
      "user",
      JSON.stringify(response.data)
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const requestPasswordReset = async (email) => {
  try {
    const response = await api.post("/auth/forgot-password", {
      email,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};


export const verifyPasswordResetOTP = async (email, otp) => {
  try {
    const response = await api.post("/auth/verify-reset-otp", {
      email,
      otp,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};


export const resetPassword = async (reset_token, password) => {
  try {
    const response = await api.post("/auth/reset-password", {
      reset_token,
      password,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};