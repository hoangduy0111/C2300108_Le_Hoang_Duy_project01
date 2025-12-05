<template>
  <div class="user-list-page">
    <nav
      class="navbar navbar-expand-lg navbar-light"
      style="background-color: #fdf6f7; border-bottom: 1px solid #eee"
    >
      <div class="container-fluid">
        <a class="navbar-brand" href="#">CHÀO MỪNG ĐẾN TRANG QUẢN TRỊ VIÊN</a>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link to="/admin/dashboard" class="nav-link"
                >Trang chủ</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/users" class="nav-link active"
                >Danh sách người dùng</router-link
              >
            </li>
            <li class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                >Danh sách sản phẩm</a
              >
              <ul class="dropdown-menu">
                <li>
                  <router-link to="/admin/products/sach" class="dropdown-item"
                    >Quản lý Sách</router-link
                  >
                </li>
                <li>
                  <router-link to="/admin/products/nxb" class="dropdown-item"
                    >Quản lý NXB</router-link
                  >
                </li>
              </ul>
            </li>
          </ul>
          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link" href="#" @click.prevent="logout">Đăng xuất</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div
      class="container-fluid py-4"
      style="background-color: #f9f9f9; min-height: calc(100vh - 56px)"
    >
      <div class="row justify-content-center">
        <div class="col-md-10 col-lg-8">
          <h4
            class="text-center mb-4"
            style="color: #4caf50; font-weight: bold"
          >
            DANH SÁCH NGƯỜI DÙNG
          </h4>

          <div class="row">
            <div class="col-md-6">
              <div class="list-group shadow-sm mb-3 user-list-box">
                <div
                  class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                  v-for="user in userList"
                  :key="user._id"
                  :class="{
                    'active-user':
                      selectedUser && selectedUser._id === user._id,
                  }"
                  @click="selectUser(user)"
                >
                  <span class="user-info">{{
                    user.HoTenDG || user.DienThoai
                  }}</span>

                  <button
                    class="btn btn-sm delete-btn"
                    @click.stop="deleteUser(user._id)"
                  >
                    <i class="bi bi-x-octagon-fill"></i>
                  </button>
                </div>

                <div
                  v-if="userList.length === 0 && !loading"
                  class="list-group-item text-center text-muted"
                >
                  Không có người dùng nào được đăng ký.
                </div>
                <div v-if="loading" class="list-group-item text-center">
                  Đang tải dữ liệu...
                </div>
              </div>
            </div>

            <div class="col-md-6">
              <div class="card p-4 shadow-sm detail-box" v-if="selectedUser">
                <h5 class="text-secondary mb-3">Chi tiết người dùng</h5>

                <p><strong>Tên:</strong> {{ selectedUser.HoTenDG }}</p>

                <p><strong>Điện thoại:</strong> {{ selectedUser.DienThoai }}</p>
                <p><strong>Địa chỉ:</strong> {{ selectedUser.DiaChi }}</p>

                <p>
                  <strong>Admin:</strong>
                  <span v-if="selectedUser.IsAdmin" class="text-success"
                    >✅</span
                  >
                  <span v-else class="text-danger">❌</span>
                </p>
              </div>
              <div class="card p-4 text-center text-muted detail-box" v-else>
                Chọn một người dùng để xem chi tiết.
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
  name: "UserList",
  data() {
    return {
      userList: [],
      loading: false,
      selectedUser: null, // Người dùng được chọn để hiển thị chi tiết
    };
  },
  methods: {
    selectUser(user) {
      this.selectedUser = user;
    },
    async fetchUserList() {
      this.loading = true;
      try {
        // Gọi API 10: Lấy danh sách độc giả
        const response = await axios.get(
          "http://localhost:3000/api/admin/docgia"
        );
        this.userList = response.data;

        // Tự động chọn người dùng đầu tiên nếu danh sách không rỗng
        if (this.userList.length > 0) {
          this.selectUser(this.userList[0]);
        }
      } catch (error) {
        console.error("Lỗi khi tải danh sách người dùng:", error);
        alert("Không thể tải danh sách người dùng từ server.");
      } finally {
        this.loading = false;
      }
    },
    async deleteUser(id) {
      if (confirm("Bạn có chắc chắn muốn xóa người dùng này?")) {
        // API XÓA ĐỘC GIẢ (Cần được bổ sung trong server.js)
        alert(`Chức năng xóa độc giả ID: ${id} (Chưa có API xóa độc giả)`);
        // if (this.selectedUser && this.selectedUser._id === id) {
        //     this.selectedUser = null;
        // }
        // this.fetchUserList();
      }
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchUserList();
  },
};
</script>

<style scoped>
.user-list-page {
  background-color: #f9f9f9;
}
.navbar {
  background-color: #fdf6f7 !important;
  border-bottom: 1px solid #eee;
}
.navbar-brand {
  color: #a78086 !important;
  font-weight: bold;
}
h4 {
  color: #4caf50;
}
.user-list-box {
  min-height: 300px;
}
.detail-box {
  min-height: 300px;
}
.list-group-item:hover {
  background-color: #e9ecef;
  cursor: pointer;
}
/* Highlight khi chọn người dùng (màu xanh dương như mẫu) */
.active-user {
  background-color: #0d6efd !important;
  color: white !important;
  border-color: #0d6efd !important;
}
.active-user .delete-btn {
  color: white !important;
}
/* Nút Xóa (theo mẫu là hình vuông đỏ) */
.delete-btn {
  background-color: transparent;
  border: none;
  color: #dc3545; /* Màu đỏ */
  padding: 0;
  font-size: 1.2rem;
}
.delete-btn:hover {
  color: #c82333;
}
.active-user .delete-btn {
  color: white !important;
}
</style>
