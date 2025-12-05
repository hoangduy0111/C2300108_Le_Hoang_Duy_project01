<template>
  <div class="admin-login-page">
    <nav
      class="navbar navbar-expand-lg navbar-light"
      style="background-color: #f8f9fa"
    >
      <div class="container-fluid">
        <a class="navbar-brand" href="#">CHÀO MỪNG ĐẾN TRANG QUẢN TRỊ VIÊN</a>
        <div class="collapse navbar-collapse">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link to="/" class="nav-link active"
                >Trang chủ</router-link
              >
            </li>
          </ul>
          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link" href="#">Đăng xuất</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div
      class="container-fluid py-3 text-center"
      style="background-color: #f1f1f1"
    >
      <h3 class="mb-0">ĐĂNG NHẬP ADMIN</h3>
    </div>

    <div
      class="login-form-container d-flex justify-content-center align-items-center"
      style="
        min-height: calc(100vh - 120px);
        background-image: url('/background.jpg');
        background-size: cover;
        background-position: center;
      "
    >
      <div
        class="card p-4 shadow"
        style="
          width: 100%;
          max-width: 400px;
          background-color: rgba(255, 255, 255, 0.8);
        "
      >
        <div v-if="loginError" class="alert alert-danger" role="alert">
          {{ loginError }}
        </div>

        <form @submit.prevent="handleLogin">
          <div class="mb-3">
            <label for="username" class="form-label">Tên đăng nhập</label>
            <input
              type="text"
              class="form-control"
              id="username"
              placeholder="Nhập tên đăng nhập"
              v-model="username"
              required
            />
          </div>
          <div class="mb-3">
            <label for="password" class="form-label">Mật khẩu</label>
            <input
              type="password"
              class="form-control"
              id="password"
              placeholder="Nhập mật khẩu"
              v-model="password"
              required
            />
          </div>
          <button type="submit" class="btn btn-primary w-100">ĐĂNG NHẬP</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
// Cần cài đặt Axios để gọi API: npm install axios
import axios from "axios";

export default {
  name: "AdminLogin",
  data() {
    return {
      username: "",
      password: "",
      loginError: "", // Biến lưu lỗi đăng nhập
    };
  },
  methods: {
    async handleLogin() {
      this.loginError = ""; // Xóa thông báo lỗi cũ
      try {
        const response = await axios.post(
          "http://localhost:3000/api/admin/login",
          {
            username: this.username,
            password: this.password,
          }
        );

        if (response.data.success) {
          alert("Đăng nhập thành công! Chuyển hướng đến Dashboard.");
          // >>> PHẦN ĐƯỢC THÊM VÀO/HOÀN THIỆN <<<

          // 1. Lưu thông tin người dùng vào localStorage (sử dụng cho AdminHome)
          // Đảm bảo response.data có chứa object user { hoTen, chucVu, ... }
          localStorage.setItem("admin", JSON.stringify(response.data.user)); // 2. Chuyển hướng đến trang Admin Dashboard

          this.$router.push({ name: "admin-dashboard" }); // Sử dụng tên route đã cấu hình cho Dashboard

          // >>> KẾT THÚC PHẦN THÊM VÀO/HOÀN THIỆN <<< // Ví dụ: this.$router.push({ name: 'admin-dashboard' }); // Đã được thay thế bằng code trên
        }
      } catch (error) {
        // Xử lý lỗi từ server (ví dụ: status 401)
        if (error.response && error.response.status === 401) {
          this.loginError =
            error.response.data.message || "Sai tên đăng nhập hoặc mật khẩu.";
        } else {
          this.loginError = "Lỗi kết nối hoặc lỗi server.";
          console.error("Lỗi đăng nhập:", error);
        }
      }
    },
  },
};
</script>

<style scoped>
/* Dùng style của Bootstrap và style tùy chỉnh từ hướng dẫn trước */
.admin-login-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.login-form-container {
  flex-grow: 1;
  /* THAY ĐỔI: Đặt hình ảnh background.jpg vào thư mục client/public */
}
.navbar {
  background-color: #fdf6f7 !important;
  border-bottom: 1px solid #eee;
}
.navbar-brand {
  color: #a78086 !important;
  font-weight: bold;
}
.container-fluid.py-3 {
  background-color: #fdf6f7 !important;
  color: #a78086;
  border-bottom: 1px solid #eee;
}
.card {
  border-radius: 10px;
  backdrop-filter: blur(5px);
}
.btn-primary {
  background-color: #5bc0de;
  border-color: #5bc0de;
}
.btn-primary:hover {
  background-color: #31b0d5;
  border-color: #31b0d5;
}
</style>
