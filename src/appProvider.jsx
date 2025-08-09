import { createContext, useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { Spin } from "antd";
import { API_ENDPOINTS } from "./config/api";

// Create Context
export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState({});
  const [auth, setAuth] = useState({ isAuth: false, role: "null" });
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Configure axios defaults
  useEffect(() => {
    axios.defaults.timeout = 30000; // 30 seconds
    axios.defaults.headers.common["Content-Type"] = "application/json";

    // Request interceptor
    axios.interceptors.request.use(
      (config) => {
        setIsLoading(true);
        return config;
      },
      (error) => {
        setIsLoading(false);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    axios.interceptors.response.use(
      (response) => {
        setIsLoading(false);
        return response;
      },
      (error) => {
        setIsLoading(false);
        if (error.response?.status === 401) {
          // Handle unauthorized access
          Cookies.remove("accessor");
          setAuth({ isAuth: false, role: "null" });
          setUser({});
          window.location.replace("/");
        }
        return Promise.reject(error);
      }
    );
  }, []);
  const fetchData = async (url) => {
    try {
      setIsLoading(true);
      const response = await axios.get(url, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${Cookies.get("accessor")}`,
        },
        responseType: "json",
      });
      return response.data;
    } catch (error) {
      console.error("Fetch error:", error);
      // Return null instead of error object to prevent React rendering issues
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ General POST Request
  const postData = async (url, data, sendToken = true) => {
    try {
      const headers = {
        Accept: "application/json",
      };
      if (sendToken) {
        headers.Authorization = `Bearer ${Cookies.get("accessor")}`;
      }

      const response = await axios({
        method: "POST",
        url,
        data,
        headers,
      });

      return response.data;
    } catch (error) {
      return (
        error.response?.data || {
          status: "ERROR",
          message: "Something went wrong!",
        }
      );
    }
  };

  // ✅ General PUT Request
  const putData = async (url, data, sendToken = true) => {
    try {
      const headers = {
        Accept: "application/json",
      };
      if (sendToken) {
        headers.Authorization = `Bearer ${Cookies.get("accessor")}`;
      }

      const response = await axios({
        method: "PUT",
        url,
        data,
        headers,
      });

      return response.data;
    } catch (error) {
      return (
        error.response?.data || {
          status: "ERROR",
          message: "Something went wrong!",
        }
      );
    }
  };

  // ✅ General DELETE Request
  const deleteData = async (url, sendToken = true) => {
    try {
      const headers = {
        Accept: "application/json",
      };
      if (sendToken) {
        headers.Authorization = `Bearer ${Cookies.get("accessor")}`;
      }

      const response = await axios({
        method: "DELETE",
        url,
        headers,
      });

      return response.data;
    } catch (error) {
      return (
        error.response?.data || {
          status: "ERROR",
          message: "Something went wrong!",
        }
      );
    }
  };

  // ✅ Fetch Hospital Data
  const fetchHospitalData = async () => {
    try {
      const response = await fetchData(API_ENDPOINTS.HOSPITALS);
      return response;
    } catch (error) {
      console.error("Error fetching hospital data:", error);
      return null;
    }
  };

  // ✅ Fetch Claims Data
  const fetchClaimsData = async () => {
    try {
      const response = await fetchData(API_ENDPOINTS.CLAIMS);
      return response;
    } catch (error) {
      console.error("Error fetching claims data:", error);
      return null;
    }
  };

  // ✅ Fetch Users Data
  const fetchUsersData = async () => {
    try {
      const response = await fetchData(API_ENDPOINTS.USERS);
      return response;
    } catch (error) {
      console.error("Error fetching users data:", error);
      return null;
    }
  };

  // ✅ Fetch Feedbacks Data
  const fetchFeedbacksData = async () => {
    try {
      const response = await fetchData(API_ENDPOINTS.FEEDBACKS);
      return response;
    } catch (error) {
      console.error("Error fetching feedbacks data:", error);
      return null;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        if (Cookies.get("accessor")) {
          const data = await fetchData(API_ENDPOINTS.AUTH);
          if (data) {
            setUser({
              ...data,
              auth: true,
              names: data?.firstName + " " + data?.lastName,
            });
            setAuth({ isAuth: true, role: data?.role });
          }
        }
      } catch (error) {
        setUser(null);
        setAuth({ auth: false });
        Cookies.remove("accessor");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center w-full h-screen splash-screen">
        <Spin tip="Express is loading..." size="large">
          <div className="logo py-10 min-w-32 bg-black/10 animate-ping"></div>
        </Spin>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        auth,
        setAuth,
        isLoading,
        setLoading,
        fetchData,
        postData,
        putData,
        deleteData,
        fetchHospitalData,
        fetchClaimsData,
        fetchUsersData,
        fetchFeedbacksData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
