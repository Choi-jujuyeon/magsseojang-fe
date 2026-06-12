const http = axios.create({
  baseURL: "",
  timeout: 30000,
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new CustomEvent("msj:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default http;
