<template>
  <div class="publisher-manage-page">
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
              <router-link to="/admin/users" class="nav-link"
                >Quản lý người dùng</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/content-management" class="nav-link"
                >Quản lý nội dung</router-link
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

    <div class="container-fluid py-4" style="background-color: #f9f9f9">
      <div class="row">
        <!-- Form thêm nhà xuất bản -->
        <div class="col-md-5">
          <div class="card p-4 shadow-sm">
            <h4 class="text-center mb-4" style="color: #4caf50">
              {{ editingId ? "CHỈNH SỬA NHÀ XUẤT BẢN" : "THÊM NHÀ XUẤT BẢN" }}
            </h4>

            <div v-if="successMessage" class="alert alert-success mb-3">
              {{ successMessage }}
            </div>
            <div v-if="errorMessage" class="alert alert-danger mb-3">
              {{ errorMessage }}
            </div>

            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label for="tenNXB" class="form-label">Tên Nhà Xuất Bản</label>
                <input
                  type="text"
                  class="form-control"
                  id="tenNXB"
                  v-model="form.TenNXB"
                  placeholder="Nhập tên nhà xuất bản"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="diaChi" class="form-label">Địa Chỉ</label>
                <input
                  type="text"
                  class="form-control"
                  id="diaChi"
                  v-model="form.DiaChi"
                  placeholder="Nhập địa chỉ"
                />
              </div>

              <div class="mb-3">
                <label for="dienThoai" class="form-label">Điện Thoại</label>
                <input
                  type="text"
                  class="form-control"
                  id="dienThoai"
                  v-model="form.DienThoai"
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input
                  type="email"
                  class="form-control"
                  id="email"
                  v-model="form.Email"
                  placeholder="Nhập email"
                />
              </div>

              <button
                type="submit"
                class="btn btn-info w-100"
                style="background-color: #5bc0de; border-color: #5bc0de"
              >
                {{ editingId ? "Cập Nhật" : "Thêm Mới" }}
              </button>
              <button
                v-if="editingId"
                type="button"
                class="btn btn-secondary w-100 mt-2"
                @click="resetForm"
              >
                Hủy
              </button>
            </form>
          </div>
        </div>

        <!-- Danh sách nhà xuất bản -->
        <div class="col-md-7">
          <div class="card p-4 shadow-sm">
            <h4 class="text-center mb-4" style="color: #4caf50">
              DANH SÁCH NHÀ XUẤT BẢN
            </h4>

            <div v-if="publishers.length === 0" class="alert alert-info">
              Chưa có nhà xuất bản nào. Hãy thêm mới!
            </div>

            <div class="table-responsive" v-else>
              <table class="table table-striped table-hover">
                <thead class="table-light">
                  <tr>
                    <th>STT</th>
                    <th>Tên Nhà Xuất Bản</th>
                    <th>Địa Chỉ</th>
                    <th>Điện Thoại</th>
                    <th>Thao Tác</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(pub, index) in publishers" :key="pub._id">
                    <td>{{ index + 1 }}</td>
                    <td>{{ pub.TenNXB }}</td>
                    <td>{{ pub.DiaChi || "-" }}</td>
                    <td>{{ pub.DienThoai || "-" }}</td>
                    <td>
                      <button
                        class="btn btn-sm btn-warning me-2"
                        @click="editPublisher(pub)"
                      >
                        Sửa
                      </button>
                      <button
                        class="btn btn-sm btn-danger"
                        @click="deletePublisher(pub._id)"
                      >
                        Xóa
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
</template>

<script>
import axios from "axios";

export default {
  name: "PublisherManage",
  data() {
    return {
      publishers: [],
      form: {
        TenNXB: "",
        DiaChi: "",
        DienThoai: "",
        Email: "",
      },
      editingId: null,
      successMessage: "",
      errorMessage: "",
    };
  },
  methods: {
    async fetchPublishers() {
      try {
        const response = await axios.get("http://localhost:3000/api/nxb");
        this.publishers = response.data || [];
      } catch (error) {
        console.error("Lỗi tải danh sách NXB:", error);
        this.errorMessage =
          "Lỗi khi tải danh sách nhà xuất bản: " + error.message;
      }
    },
    async submitForm() {
      if (!this.form.TenNXB.trim()) {
        this.errorMessage = "Tên nhà xuất bản không được để trống!";
        return;
      }

      try {
        this.errorMessage = "";
        this.successMessage = "";

        if (this.editingId) {
          // Cập nhật
          await axios.put(
            `http://localhost:3000/api/admin/nxb/${this.editingId}`,
            this.form
          );
          this.successMessage = "Cập nhật nhà xuất bản thành công!";
        } else {
          // Thêm mới
          await axios.post("http://localhost:3000/api/admin/nxb", this.form);
          this.successMessage = "Thêm nhà xuất bản thành công!";
        }

        this.resetForm();
        this.fetchPublishers();

        setTimeout(() => {
          this.successMessage = "";
        }, 3000);
      } catch (error) {
        this.errorMessage =
          "Lỗi khi lưu: " + (error.response?.data?.message || error.message);
      }
    },
    editPublisher(pub) {
      this.editingId = pub._id;
      this.form = {
        TenNXB: pub.TenNXB,
        DiaChi: pub.DiaChi || "",
        DienThoai: pub.DienThoai || "",
        Email: pub.Email || "",
      };
    },
    async deletePublisher(id) {
      if (confirm("Bạn có chắc chắn muốn xóa nhà xuất bản này?")) {
        try {
          this.errorMessage = "";
          this.successMessage = "";
          await axios.delete(`http://localhost:3000/api/admin/nxb/${id}`);
          this.successMessage = "Xóa nhà xuất bản thành công!";
          this.fetchPublishers();

          setTimeout(() => {
            this.successMessage = "";
          }, 3000);
        } catch (error) {
          this.errorMessage =
            "Lỗi khi xóa: " + (error.response?.data?.message || error.message);
        }
      }
    },
    resetForm() {
      this.form = {
        TenNXB: "",
        DiaChi: "",
        DienThoai: "",
        Email: "",
      };
      this.editingId = null;
      this.errorMessage = "";
      this.successMessage = "";
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchPublishers();
  },
};
</script>

<style scoped>
.publisher-manage-page {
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

.dropdown-menu a.dropdown-item {
  color: #a78086 !important;
}

.card {
  border: 1px solid #ddd;
  border-radius: 8px;
}

h4 {
  color: #4caf50;
  font-weight: bold;
}

.form-label {
  font-weight: 500;
}

.btn-info {
  background-color: #5bc0de;
  border-color: #5bc0de;
  color: white;
}

.btn-info:hover {
  background-color: #31b0d5;
  border-color: #31b0d5;
}

.table {
  margin-bottom: 0;
}

.btn-sm {
  padding: 0.4rem 0.6rem;
  font-size: 0.875rem;
}
</style>
