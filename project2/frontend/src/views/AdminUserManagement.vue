<template>
  <div class="admin-user-page">
    <nav
      class="navbar navbar-expand-lg navbar-light"
      style="background-color: #fdf6f7"
    >
      <div class="container-fluid">
        <a class="navbar-brand" href="#">QUẢN LÝ NGƯỜI DÙNG</a>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link
                to="/admin/dashboard"
                class="nav-link"
                aria-current="page"
                >Trang chủ</router-link
              >
            </li>
            <li class="nav-item">
              <a class="nav-link active">Quản lý người dùng</a>
            </li>
            <li class="nav-item">
              <router-link to="/admin/content-management" class="nav-link"
                >Quản lý nội dung</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/borrow-management" class="nav-link"
                >Quản lý mượn/trả</router-link
              >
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

    <div class="container-fluid mt-4">
      <!-- Tabs Navigation -->
      <div class="row">
        <div class="col-12">
          <ul class="nav nav-tabs" id="userTabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button
                class="nav-link active"
                id="users-tab"
                data-bs-toggle="tab"
                data-bs-target="#users-content"
                type="button"
                role="tab"
                aria-controls="users-content"
                aria-selected="true"
              >
                <i class="bi bi-people me-2"></i> Quản lý Độc Giả
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button
                class="nav-link"
                id="admins-tab"
                data-bs-toggle="tab"
                data-bs-target="#admins-content"
                type="button"
                role="tab"
                aria-controls="admins-content"
                aria-selected="false"
              >
                <i class="bi bi-shield-lock me-2"></i> Quản lý Admin
              </button>
            </li>
          </ul>

          <!-- Tab Content -->
          <div class="tab-content" id="userTabsContent">
            <!-- Users Tab (Độc Giả) -->
            <div
              class="tab-pane fade show active"
              id="users-content"
              role="tabpanel"
              aria-labelledby="users-tab"
            >
              <div class="mt-4">
                <h4 style="color: #4caf50; font-weight: bold">
                  DANH SÁCH ĐỘC GIẢ
                </h4>

                <div class="input-group mb-3" style="max-width: 400px">
                  <input
                    type="text"
                    class="form-control"
                    placeholder="Tìm kiếm độc giả..."
                    v-model="searchUser"
                  />
                  <button class="btn btn-outline-secondary" type="button">
                    Tìm kiếm
                  </button>
                </div>

                <div class="table-responsive">
                  <table class="table table-striped table-hover">
                    <thead class="table-light">
                      <tr>
                        <th>STT</th>
                        <th>Họ Tên</th>
                        <th>Điện Thoại</th>
                        <th>Địa Chỉ</th>
                        <th>Ngày Đăng Ký</th>
                        <th>Thao Tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(user, idx) in filteredUsers" :key="user._id">
                        <td>{{ idx + 1 }}</td>
                        <td>{{ user.HoTenDG || "-" }}</td>
                        <td>{{ user.DienThoai || "-" }}</td>
                        <td>{{ user.DiaChi || "-" }}</td>
                        <td>{{ formatDate(user.NgayDangKy) }}</td>
                        <td>
                          <button
                            class="btn btn-sm btn-danger"
                            @click="deleteUser(user._id)"
                          >
                            <i class="bi bi-trash"></i> Xóa
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div v-if="users.length === 0" class="alert alert-info mt-3">
                  Chưa có độc giả nào.
                </div>
              </div>
            </div>

            <!-- Admins Tab -->
            <div
              class="tab-pane fade"
              id="admins-content"
              role="tabpanel"
              aria-labelledby="admins-tab"
            >
              <div class="row mt-4">
                <!-- Form Thêm/Sửa Admin -->
                <div class="col-md-5">
                  <div class="card p-4 shadow-sm">
                    <h5 style="color: #4caf50; font-weight: bold">
                      {{
                        editingAdminId
                          ? "CHỈNH SỬA TÀI KHOẢN ADMIN"
                          : "THÊM TÀI KHOẢN ADMIN"
                      }}
                    </h5>

                    <div v-if="successMessage" class="alert alert-success mb-3">
                      {{ successMessage }}
                    </div>
                    <div v-if="errorMessage" class="alert alert-danger mb-3">
                      {{ errorMessage }}
                    </div>

                    <form @submit.prevent="submitAdmin">
                      <div class="mb-3">
                        <label for="msnv" class="form-label"
                          >Mã Số Nhân Viên (Tên Đăng Nhập)</label
                        >
                        <input
                          type="text"
                          class="form-control"
                          id="msnv"
                          v-model="adminForm.MSNV"
                          placeholder="Nhập mã số nhân viên"
                          :disabled="editingAdminId"
                          required
                        />
                        <small class="text-muted" v-if="editingAdminId"
                          >Không thể thay đổi mã số nhân viên</small
                        >
                      </div>

                      <div class="mb-3">
                        <label for="password" class="form-label"
                          >Mật khẩu
                          {{
                            editingAdminId ? "(Để trống nếu không đổi)" : ""
                          }}</label
                        >
                        <input
                          type="password"
                          class="form-control"
                          id="password"
                          v-model="adminForm.Password"
                          placeholder="Nhập mật khẩu"
                          :required="!editingAdminId"
                        />
                      </div>

                      <div class="mb-3">
                        <label for="hoTen" class="form-label">Họ Tên</label>
                        <input
                          type="text"
                          class="form-control"
                          id="hoTen"
                          v-model="adminForm.HoTenNV"
                          placeholder="Nhập họ tên"
                          required
                        />
                      </div>

                      <div class="mb-3">
                        <label for="email" class="form-label">Email</label>
                        <input
                          type="email"
                          class="form-control"
                          id="email"
                          v-model="adminForm.Email"
                          placeholder="Nhập email"
                        />
                      </div>

                      <div class="mb-3">
                        <label for="chucvu" class="form-label">Chức Vụ</label>
                        <input
                          type="text"
                          class="form-control"
                          id="chucvu"
                          v-model="adminForm.Chucvu"
                          placeholder="Nhập chức vụ"
                        />
                      </div>

                      <div class="mb-3">
                        <label for="dienthoai" class="form-label"
                          >Số Điện Thoại</label
                        >
                        <input
                          type="text"
                          class="form-control"
                          id="dienthoai"
                          v-model="adminForm.DienThoai"
                          placeholder="Nhập số điện thoại"
                        />
                      </div>

                      <div class="mb-3">
                        <label for="diachi" class="form-label">Địa Chỉ</label>
                        <textarea
                          class="form-control"
                          id="diachi"
                          v-model="adminForm.DiaChi"
                          placeholder="Nhập địa chỉ"
                          rows="2"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        class="btn btn-info w-100"
                        style="background-color: #5bc0de; border-color: #5bc0de"
                      >
                        {{ editingAdminId ? "Cập Nhật" : "Thêm Mới" }}
                      </button>
                      <button
                        v-if="editingAdminId"
                        type="button"
                        class="btn btn-secondary w-100 mt-2"
                        @click="resetAdminForm"
                      >
                        Hủy
                      </button>
                    </form>
                  </div>
                </div>

                <!-- Admins List -->
                <div class="col-md-7">
                  <div class="card p-4 shadow-sm">
                    <h5 style="color: #4caf50; font-weight: bold">
                      DANH SÁCH ADMIN
                    </h5>

                    <div v-if="admins.length === 0" class="alert alert-info">
                      Chưa có admin nào.
                    </div>

                    <div class="table-responsive" v-else>
                      <table class="table table-striped table-hover">
                        <thead class="table-light">
                          <tr>
                            <th>STT</th>
                            <th>Mã Số NV</th>
                            <th>Họ Tên</th>
                            <th>Điện Thoại</th>
                            <th>Địa Chỉ</th>
                            <th>Chức Vụ</th>
                            <th>Thao Tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(admin, idx) in admins" :key="admin._id">
                            <td>{{ idx + 1 }}</td>
                            <td>{{ admin.MSNV }}</td>
                            <td>{{ admin.HoTenNV || "-" }}</td>
                            <td>{{ admin.DienThoai || "-" }}</td>
                            <td>{{ admin.DiaChi || "-" }}</td>
                            <td>{{ admin.Chucvu || "-" }}</td>
                            <td>
                              <button
                                class="btn btn-sm btn-warning me-2"
                                @click="editAdmin(admin)"
                              >
                                <i class="bi bi-pencil"></i> Sửa
                              </button>
                              <button
                                class="btn btn-sm btn-danger"
                                @click="deleteAdmin(admin._id)"
                              >
                                <i class="bi bi-trash"></i> Xóa
                              </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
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
  name: "AdminUserManagement",
  data() {
    return {
      users: [],
      admins: [],
      searchUser: "",
      adminForm: {
        MSNV: "",
        Password: "",
        HoTenNV: "",
        Email: "",
        Chucvu: "Quản trị viên",
        DienThoai: "",
        DiaChi: "",
      },
      editingAdminId: null,
      successMessage: "",
      errorMessage: "",
    };
  },
  computed: {
    filteredUsers() {
      if (!this.searchUser) return this.users;
      const term = this.searchUser.toLowerCase();
      return this.users.filter(
        (user) =>
          (user.HoTenDG && user.HoTenDG.toLowerCase().includes(term)) ||
          (user.DienThoai && user.DienThoai.toLowerCase().includes(term))
      );
    },
  },
  methods: {
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleDateString("vi-VN");
    },
    async fetchUsers() {
      try {
        const response = await axios.get(
          "http://localhost:3000/api/admin/docgia"
        );
        this.users = response.data || [];
      } catch (error) {
        console.error("Lỗi tải danh sách độc giả:", error);
        this.errorMessage = "Không thể tải danh sách độc giả.";
      }
    },
    async fetchAdmins() {
      try {
        // Giả sử backend có API lấy danh sách admin: GET /api/admin/list
        // Nếu chưa có, ta có thể giả lập dữ liệu mẫu hoặc thêm API mới
        const response = await axios.get(
          "http://localhost:3000/api/admin/list"
        );
        console.log("Admin list response:", response.data);
        // Normalize to expected fields if necessary
        this.admins = (response.data || []).map((a) => ({
          _id: a._id || a.maNhanVien || a.id,
          MSNV: a.MSNV || a.MSNV || (a.dienThoai ? a.dienThoai : ""),
          HoTenNV: a.HoTenNV || a.hoTen || a.HoTenNV || "",
          DienThoai: a.DienThoai || a.dienThoai || "",
          DiaChi: a.DiaChi || a.DiaChi || "",
          Chucvu: a.Chucvu || a.chucVu || "Quản trị viên",
        }));
      } catch (error) {
        console.error("Lỗi tải danh sách admin:", error);
        // Nếu API chưa tồn tại, trả về mảng trống
        this.admins = [];
      }
    },
    async deleteUser(id) {
      if (confirm("Bạn có chắc chắn muốn xóa độc giả này?")) {
        try {
          // Backend chưa có API xóa độc giả, ta cần thêm
          // POST /api/admin/docgia/:id/delete hoặc DELETE /api/admin/docgia/:id
          await axios.delete(`http://localhost:3000/api/admin/docgia/${id}`);
          this.successMessage = "Xóa độc giả thành công!";
          this.fetchUsers();
          setTimeout(() => (this.successMessage = ""), 3000);
        } catch (error) {
          console.error("Lỗi xóa độc giả:", error);
          alert("Không thể xóa độc giả. Vui lòng thử lại.");
        }
      }
    },
    async submitAdmin() {
      if (!this.adminForm.MSNV.trim()) {
        this.errorMessage = "Mã số nhân viên không được để trống!";
        return;
      }
      if (!this.editingAdminId && !this.adminForm.Password.trim()) {
        this.errorMessage = "Mật khẩu không được để trống!";
        return;
      }

      try {
        this.errorMessage = "";
        this.successMessage = "";

        if (this.editingAdminId) {
          // Update - không gửi MSNV nếu không đổi
          const updatePayload = { ...this.adminForm };
          if (!updatePayload.Password) delete updatePayload.Password;
          delete updatePayload.MSNV;

          await axios.put(
            `http://localhost:3000/api/admin/update/${this.editingAdminId}`,
            updatePayload
          );
          this.successMessage = "Cập nhật tài khoản admin thành công!";
        } else {
          // Create
          await axios.post(
            "http://localhost:3000/api/admin/register",
            this.adminForm
          );
          this.successMessage = "Thêm tài khoản admin thành công!";
        }

        this.resetAdminForm();
        this.fetchAdmins();
        setTimeout(() => (this.successMessage = ""), 3000);
      } catch (error) {
        this.errorMessage =
          "Lỗi khi lưu: " + (error.response?.data?.message || error.message);
      }
    },
    editAdmin(admin) {
      this.editingAdminId = admin._id;
      this.adminForm = {
        MSNV: admin.MSNV,
        Password: "",
        HoTenNV: admin.HoTenNV || "",
        Email: admin.Email || "",
        Chucvu: admin.Chucvu || "Quản trị viên",
        DienThoai: admin.DienThoai || "",
        DiaChi: admin.DiaChi || "",
      };
    },
    async deleteAdmin(id) {
      if (confirm("Bạn có chắc chắn muốn xóa tài khoản admin này?")) {
        try {
          await axios.delete(`http://localhost:3000/api/admin/nhanvien/${id}`);
          this.successMessage = "Xóa tài khoản admin thành công!";
          this.fetchAdmins();
          setTimeout(() => (this.successMessage = ""), 3000);
        } catch (error) {
          console.error("Lỗi xóa admin:", error);
          alert("Không thể xóa tài khoản admin. Vui lòng thử lại.");
        }
      }
    },
    resetAdminForm() {
      this.adminForm = {
        MSNV: "",
        Password: "",
        HoTenNV: "",
        Email: "",
        Chucvu: "Quản trị viên",
        DienThoai: "",
        DiaChi: "",
      };
      this.editingAdminId = null;
      this.successMessage = "";
      this.errorMessage = "";
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchUsers();
    this.fetchAdmins();
  },
};
</script>

<style scoped>
.admin-user-page {
  min-height: 100vh;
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

.nav-link {
  color: #a78086 !important;
}

.nav-link.active {
  color: #5bc0de !important;
  font-weight: bold;
}

.nav-tabs .nav-link {
  color: #333;
  border: 1px solid #ddd;
  border-bottom: none;
}

.nav-tabs .nav-link.active {
  background-color: white;
  color: #5bc0de;
  border: 1px solid #ddd;
  border-bottom: 3px solid #5bc0de;
}

.table-light {
  background-color: #f8f9fa;
}
</style>
