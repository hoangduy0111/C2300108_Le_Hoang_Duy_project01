<template>
  <div class="user-profile-page">
    <header class="main-header shadow-sm">
      <div
        class="container d-flex justify-content-between align-items-center py-2"
      >
        <router-link to="/" class="logo-link">
          <span class="logo-text">QUẢN LÝ THƯ VIỆN</span>
        </router-link>
        <nav class="main-nav d-none d-lg-block">
          <ul class="nav">
            <li class="nav-item">
              <router-link to="/" class="nav-link">TRANG CHỦ</router-link>
            </li>
            <li class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                >THỂ LOẠI</a
              >
              <ul class="dropdown-menu"></ul>
            </li>
            <li class="nav-item">
              <router-link to="/contact" class="nav-link">LIÊN HỆ</router-link>
            </li>
          </ul>
        </nav>
        <div class="d-flex align-items-center">
          <div class="search-box me-3 d-none d-md-flex">
            <input
              type="text"
              class="form-control"
              placeholder="Tìm kiếm"
              v-model="searchTerm"
            />
            <button class="btn search-btn" @click="searchBooks">
              <i class="bi bi-search"></i>
            </button>
          </div>
          <router-link
            to="/profile"
            class="text-white nav-link account-link active"
          >
            <i class="bi bi-person-fill me-1"></i> Hồ sơ
          </router-link>
          <button @click="logout" class="btn btn-sm btn-outline-light ms-2">
            Đăng xuất
          </button>
        </div>
      </div>
    </header>

    <div class="container py-5 content-wrapper">
      <div class="row justify-content-center">
        <div class="col-md-10 col-lg-8">
          <h3 class="text-center mb-5 profile-header">THÔNG TIN NGƯỜI DÙNG</h3>

          <div class="row">
            <div class="col-md-6 mb-4">
              <div class="card p-4 h-100 shadow-sm display-info-card">
                <h5 class="info-title">
                  Họ tên người dùng:
                  <span class="info-value">{{ docGia.HoTenDG }}</span>
                </h5>
                <h5 class="info-title">
                  Điện thoại:
                  <span class="info-value">{{ docGia.DienThoai }}</span>
                </h5>
                <h5 class="info-title">
                  Địa chỉ: <span class="info-value">{{ docGia.DiaChi }}</span>
                </h5>

                <hr />

                <button
                  class="btn btn-sm btn-outline-success mt-3 edit-btn"
                  @click="isEditing = true"
                >
                  <i class="bi bi-pencil-square me-1"></i> Chỉnh sửa thông tin
                </button>
                <button
                  class="btn btn-sm btn-outline-primary mt-2 ms-2"
                  @click="$router.push({ name: 'user-borrow-history' })"
                >
                  <i class="bi bi-clock-history me-1"></i> Lịch sử mượn
                </button>
              </div>
            </div>

            <div class="col-md-6 mb-4">
              <div class="card p-4 h-100 shadow-sm edit-form-card">
                <form @submit.prevent="updateProfile">
                  <div class="mb-3">
                    <label for="hoTen" class="form-label"
                      >Họ tên người dùng:</label
                    >
                    <input
                      type="text"
                      class="form-control"
                      id="hoTen"
                      v-model="editData.HoTenDG"
                      :disabled="!isEditing"
                      required
                    />
                  </div>

                  <div class="mb-3">
                    <label for="dienThoai" class="form-label"
                      >Điện thoại (Không sửa):</label
                    >
                    <input
                      type="text"
                      class="form-control"
                      id="dienThoai"
                      :value="docGia.DienThoai"
                      disabled
                    />
                  </div>

                  <div class="mb-3">
                    <label for="diaChi" class="form-label">Địa chỉ:</label>
                    <input
                      type="text"
                      class="form-control"
                      id="diaChi"
                      v-model="editData.DiaChi"
                      :disabled="!isEditing"
                      required
                    />
                  </div>

                  <div class="mb-3">
                    <label for="password" class="form-label"
                      >Mật khẩu mới (Nếu muốn thay đổi):</label
                    >
                    <input
                      type="password"
                      class="form-control"
                      id="password"
                      v-model="editData.Password"
                      :disabled="!isEditing"
                      placeholder="Để trống nếu không đổi"
                    />
                  </div>

                  <button
                    type="submit"
                    class="btn btn-info w-100 mt-3 update-btn"
                    :disabled="!isEditing"
                  >
                    Cập nhật
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "UserProfileEdit",
  data() {
    return {
      searchTerm: "",
      docGia: {
        // Dữ liệu hiện tại
        _id: null,
        HoTenDG: "Đang tải...",
        DienThoai: "",
        DiaChi: "",
      },
      editData: {
        // Dữ liệu form chỉnh sửa
        HoTenDG: "",
        DiaChi: "",
        Password: "", // Mật khẩu mới
      },
      isEditing: false, // Trạng thái chỉnh sửa
    };
  },
  methods: {
    searchBooks() {
      if (!this.searchTerm || !this.searchTerm.trim()) return;
      this.$router.push({
        name: "book-search-results",
        params: { searchTerm: this.searchTerm },
      });
    },
    async fetchUserProfile() {
      // 1. Lấy MaDocGia từ localStorage (sau khi độc giả đăng nhập)
      const userData = JSON.parse(localStorage.getItem("user"));
      if (!userData || !userData.maDocGia) {
        alert("Vui lòng đăng nhập để xem thông tin cá nhân.");
        this.$router.push({ name: "user-login" });
        return;
      }
      const docGiaId = userData.maDocGia;

      try {
        // 2. Gọi API để lấy thông tin chi tiết (Cần tạo API này ở Backend)
        const response = await axios.get(
          `http://localhost:3000/api/user/${docGiaId}`
        );
        const data = response.data;

        // 3. Cập nhật dữ liệu hiện tại
        this.docGia = {
          _id: data._id,
          HoTenDG: data.HoTenDG,
          DienThoai: data.DienThoai,
          DiaChi: data.DiaChi,
        };

        // 4. Gán dữ liệu hiện tại vào form chỉnh sửa
        this.editData.HoTenDG = data.HoTenDG;
        this.editData.DiaChi = data.DiaChi;
        this.editData.Password = ""; // Không bao giờ load mật khẩu cũ vào form
      } catch (error) {
        console.error("Lỗi khi tải thông tin người dùng:", error);
        alert("Lỗi khi tải thông tin cá nhân. Vui lòng thử lại.");
      }
    },
    async updateProfile() {
      if (!this.isEditing) return;

      const docGiaId = this.docGia._id;
      if (!docGiaId) return;

      // Chuẩn bị dữ liệu gửi đi (chỉ gửi các trường có giá trị)
      const updatePayload = {
        HoTenDG: this.editData.HoTenDG,
        DiaChi: this.editData.DiaChi,
      };
      // Chỉ gửi Password nếu người dùng có nhập mật khẩu mới
      if (this.editData.Password) {
        updatePayload.Password = this.editData.Password;
      }

      try {
        // Gọi API PUT để cập nhật (Cần tạo API này ở Backend)
        const response = await axios.put(
          `http://localhost:3000/api/user/${docGiaId}`,
          updatePayload
        );

        if (response.status === 200) {
          alert("Cập nhật thông tin thành công!");
          this.isEditing = false; // Tắt trạng thái chỉnh sửa
          // Cập nhật lại dữ liệu hiển thị sau khi thành công
          this.fetchUserProfile();
        }
      } catch (error) {
        alert(
          "Lỗi khi cập nhật thông tin: " +
            (error.response?.data?.message || error.message)
        );
        console.error("Lỗi API cập nhật:", error);
      }
    },
    logout() {
      localStorage.removeItem("user");
      alert("Đã đăng xuất!");
      this.$router.push({ name: "home" });
    },
  },
  mounted() {
    this.fetchUserProfile();
  },
};
</script>

<style scoped>
/* Tái sử dụng style Header từ HomePage.vue */
:root {
  --primary-color: #3b9b9b;
  --secondary-color: #ffc107;
}
.main-header {
  background-color: #3b9b9b;
  color: white;
  position: sticky;
  top: 0;
  z-index: 1000;
}
.search-box {
  display: flex;
  align-items: center;
}
.search-box .form-control {
  width: 220px;
}
.search-box .search-btn {
  margin-left: 6px;
  background: transparent;
  border: none;
  color: white;
}
.logo-text {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}
.main-nav .nav-link {
  color: white;
}
.account-link {
  font-weight: bold;
}
.content-wrapper {
  min-height: calc(100vh - 56px);
  background-color: #f8f9fa;
}

/* Style cho Trang Profile */
.profile-header {
  font-weight: bold;
  color: #3b9b9b;
  border-bottom: 3px solid #3b9b9b;
  display: inline-block;
  padding-bottom: 5px;
}

/* Cột Hiển thị thông tin */
.display-info-card {
  background-color: #e0f7fa; /* Nền xanh nhạt hơn */
  border: 1px solid #b2ebf2;
}
.info-title {
  font-size: 1.1rem;
  font-weight: bold;
  color: #4caf50; /* Màu xanh lá cây cho tiêu đề */
}
.info-value {
  font-weight: normal;
  color: #333;
  float: right;
}
.edit-btn {
  border: 1px dashed #4caf50;
  color: #4caf50;
  font-weight: bold;
}

/* Cột Form Chỉnh sửa */
.edit-form-card {
  border: 1px solid #dee2e6;
}
.form-label {
  font-weight: 500;
  color: #333;
}
.update-btn {
  background-color: #5bc0de;
  border-color: #5bc0de;
  color: white;
  font-weight: bold;
}
</style>
