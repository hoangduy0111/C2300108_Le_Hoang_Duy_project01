<template>
  <div class="register-page d-flex justify-content-center align-items-center">
    <div class="register-card p-5 shadow-lg">
      <h3 class="text-center mb-5 header-text">ĐĂNG KÝ TÀI KHOẢN</h3>

      <div class="plant-image"></div>

      <form @submit.prevent="register">
        <div class="mb-4">
          <label for="hoTen" class="form-label">Họ và tên</label>
          <input
            type="text"
            class="form-control"
            id="hoTen"
            placeholder="Nhập tên đăng ký"
            v-model="docGia.HoTenDG"
            required
          />
        </div>

        <div class="mb-4">
          <label for="dienThoai" class="form-label">Điện thoại</label>
          <input
            type="tel"
            class="form-control"
            id="dienThoai"
            placeholder="Nhập SĐT để làm tên đăng nhập"
            v-model="docGia.DienThoai"
            pattern="[0-9]{10,11}"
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
            v-model="docGia.Password"
            required
            minlength="6"
          />
        </div>

        <div class="mb-4">
          <label for="diaChi" class="form-label">Địa chỉ</label>
          <input
            type="text"
            class="form-control"
            id="diaChi"
            placeholder="Nhập địa chỉ"
            v-model="docGia.DiaChi"
            required
          />
        </div>

        <button type="submit" class="btn btn-primary w-100 mt-3 register-btn">
          ĐĂNG KÝ
        </button>
      </form>

      <p class="text-center mt-4">
        Nếu bạn đã có tài khoản
        <router-link to="/login" class="login-link">Đăng nhập</router-link>
      </p>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "UserRegister",
  data() {
    return {
      docGia: {
        HoTenDG: "",
        DienThoai: "", // Tương đương trường Email/Username
        Password: "",
        DiaChi: "",
      },
    };
  },
  methods: {
    async register() {
      try {
        const response = await axios.post(
          "http://localhost:3000/api/user/register",
          this.docGia
        );

        if (response.status === 201) {
          alert("Đăng ký tài khoản độc giả thành công! Vui lòng đăng nhập.");
          this.$router.push({ name: "user-login" });
        }
      } catch (error) {
        alert(
          "Lỗi khi đăng ký: " +
            (error.response?.data?.message ||
              "Không thể kết nối đến server hoặc số điện thoại đã tồn tại.")
        );
        console.error("Lỗi API đăng ký:", error);
      }
    },
  },
};
</script>

<style scoped>
/* Màu sắc lấy cảm hứng từ mẫu (Hồng nhạt/Cam nhạt) */
:root {
  --primary-bg: #ffe4e1; /* Màu hồng nhạt */
  --secondary-bg: #fdf5e6; /* Màu kem/trắng */
  --header-color: #a0522d; /* Màu nâu đất */
}

.register-page {
  min-height: 100vh;
  background-color: var(--primary-bg); /* Nền ngoài màu hồng nhạt */
  /* Thêm hiệu ứng đường cong và trái tim theo mẫu */
  background-image: url("data:image/svg+xml;utf8,<svg ...>"); /* Dùng ảnh nền hoặc SVG phức tạp hơn */
}
.register-card {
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
  top: 50px;
  right: -50px;
  z-index: 1; /* Đặt dưới tiêu đề */
  opacity: 0.8;
}
.plant-image img {
  width: 150px;
  height: auto;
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

.register-btn {
  background-color: #4caf50; /* Màu xanh lá nổi bật cho nút Đăng ký */
  border-color: #4caf50;
  font-size: 1.1rem;
  padding: 10px;
  border-radius: 8px;
}
.register-btn:hover {
  background-color: #388e3c;
  border-color: #388e3c;
}

.login-link {
  color: #4caf50; /* Màu xanh lá cho link Đăng nhập */
  font-weight: bold;
  text-decoration: none;
}
</style>
