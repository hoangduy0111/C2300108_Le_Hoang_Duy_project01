<template>
  <div class="login-page d-flex justify-content-center align-items-center">
    <div class="login-card p-5 shadow-lg">
      <h3 class="text-center mb-5 header-text">ĐĂNG NHẬP</h3>

      <div class="plant-image"></div>

      <form @submit.prevent="login">
        <div class="mb-4">
          <label for="username" class="form-label">Tên đăng nhập (SĐT)</label>
          <input
            type="text"
            class="form-control"
            id="username"
            placeholder="Nhập tên đăng nhập"
            v-model="loginData.DienThoai"
            required
          />
        </div>

        <div class="mb-4">
          <label for="password" class="form-label">Mật khẩu</label>
          <input
            type="password"
            class="form-control"
            id="password"
            placeholder="Nhập mật khẩu"
            v-model="loginData.Password"
            required
          />
        </div>

        <button type="submit" class="btn btn-primary w-100 mt-3 login-btn">
          ĐĂNG NHẬP
        </button>
      </form>

      <p class="text-center mt-4">
        Nếu bạn chưa có tài khoản
        <router-link to="/register" class="register-link">Đăng ký</router-link>
      </p>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "UserLogin",
  data() {
    return {
      loginData: {
        DienThoai: "", // Dùng SĐT làm tên đăng nhập
        Password: "",
      },
    };
  },
  methods: {
    async login() {
      try {
        const response = await axios.post(
          "http://localhost:3000/api/user/login",
          this.loginData
        );
        if (response.data.success) {
          const user = response.data.user;
          alert(
            (user.isAdmin
              ? "Đăng nhập admin thành công! Chào mừng "
              : "Đăng nhập độc giả thành công! Chào mừng ") + user.hoTen
          );
          localStorage.setItem("user", JSON.stringify(user));
          if (user.isAdmin) {
            this.$router.push({ name: "admin-dashboard" });
          } else {
            this.$router.push({ name: "home" });
          }
        } else {
          alert(response.data.message || "Sai tên đăng nhập hoặc mật khẩu.");
        }
      } catch (error) {
        alert(
          "Lỗi khi đăng nhập: " +
            (error.response?.data?.message || "Không thể kết nối đến server.")
        );
        console.error("Lỗi API đăng nhập:", error);
      }
    },
  },
};
</script>

<style scoped>
/* Màu sắc lấy cảm hứng từ mẫu (Hồng nhạt/Cam nhạt) */
:root {
  --primary-bg: #ffe4e1; /* Màu hồng nhạt */
  --header-color: #a0522d; /* Màu nâu đất */
}

.login-page {
  min-height: 100vh;
  background-color: var(--primary-bg); /* Nền ngoài màu hồng nhạt */
  /* Thêm hiệu ứng đường cong và trái tim theo mẫu */
  background-image: url("data:image/svg+xml;utf8,<svg ...>");
}
.login-card {
  max-width: 450px;
  width: 100%;
  border-radius: 15px;
  background-color: white; /* Nền form màu trắng */
  position: relative;
  overflow: hidden;
  border: none;
}
.header-text {
  color: var(--header-color);
  font-weight: 900;
}

/* Ảnh cây cảnh - Vị trí tuyệt đối để khớp mẫu */
.plant-image {
  position: absolute;
  bottom: 0px;
  right: -20px;
  z-index: 1;
  opacity: 0.8;
}

/* Form controls */
.form-label {
  font-weight: bold;
  color: var(--header-color);
}
.form-control {
  border-radius: 8px;
  border-color: #e0e0e0;
  padding: 10px 15px;
}
.form-control::placeholder {
  color: #b0b0b0;
}

.login-btn {
  background-color: #5bc0de; /* Màu xanh dương cho nút Đăng nhập */
  border-color: #5bc0de;
  font-size: 1.1rem;
  padding: 10px;
  border-radius: 8px;
}
.login-btn:hover {
  background-color: #31b0d5;
  border-color: #31b0d5;
}

.register-link {
  color: #4caf50; /* Màu xanh lá cho link Đăng ký */
  font-weight: bold;
  text-decoration: none;
}
</style>
