<template>
  <div class="product-add-page">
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
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
          <div class="card p-4 shadow-sm">
            <h3 class="text-center mb-4" style="color: #4caf50">
              THÊM SÁCH MỚI
            </h3>

            <form @submit.prevent="addProduct">
              <div class="mb-3">
                <label for="tenSach" class="form-label">Tên sách</label>
                <input
                  type="text"
                  class="form-control"
                  id="tenSach"
                  placeholder="Nhập tên sách"
                  v-model="sach.TenSach"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="hinhAnh" class="form-label"
                  >Ảnh bìa (tải lên)</label
                >
                <div class="input-group">
                  <input
                    type="file"
                    class="form-control"
                    id="hinhAnh"
                    ref="fileInput"
                    @change="onFileChange"
                    accept="image/*"
                  />
                </div>
                <div v-if="imagePreview || sach.HinhAnh" class="mt-2">
                  <small>Ảnh chọn/hiện tại:</small>
                  <div>
                    <img
                      :src="imagePreview || sach.HinhAnh"
                      alt="preview"
                      style="max-width: 120px; max-height: 160px"
                    />
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label for="donGia" class="form-label">Đơn giá</label>
                <input
                  type="number"
                  class="form-control"
                  id="donGia"
                  placeholder="Nhập giá sách"
                  v-model="sach.DonGia"
                  required
                  min="0"
                />
              </div>

              <div class="mb-3">
                <label for="tacGia" class="form-label">Tác giả</label>
                <input
                  type="text"
                  class="form-control"
                  id="tacGia"
                  placeholder="Nhập tên tác giả"
                  v-model="sach.TacGia"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="namXuatBan" class="form-label">Năm Xuất Bản</label>
                <input
                  type="number"
                  class="form-control"
                  id="namXuatBan"
                  placeholder="Nhập năm xuất bản"
                  v-model="sach.NamXuatBan"
                  required
                  min="1900"
                />
              </div>

              <div class="mb-3">
                <label for="maNXB" class="form-label">Nhà Xuất Bản</label>
                <select
                  class="form-select"
                  id="maNXB"
                  v-model="sach.MaNXB"
                  required
                >
                  <option value="" disabled>Chọn Nhà Xuất Bản</option>
                  <option
                    v-for="nxb in dsNXB"
                    :key="nxb._id"
                    :value="nxb.TenNXB"
                  >
                    {{ nxb.TenNXB }}
                  </option>
                </select>
              </div>

              <div class="mb-3">
                <label for="soQuyen" class="form-label"
                  >Số Quyển (Số lượng)</label
                >
                <input
                  type="number"
                  class="form-control"
                  id="soQuyen"
                  placeholder="Nhập số lượng sách"
                  v-model="sach.SoQuyen"
                  required
                  min="1"
                />
              </div>

              <button
                type="submit"
                class="btn btn-info w-100 mt-3"
                style="background-color: #5bc0de; border-color: #5bc0de"
              >
                Thêm Sách
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "ProductAdd",
  data() {
    return {
      sach: {
        TenSach: "",
        HinhAnh: "",
        DonGia: null,
        TacGia: "",
        NamXuatBan: null,
        MaNXB: "",
        SoQuyen: null,
      },
      imageFile: null,
      imagePreview: null,
      dsNXB: [], // Danh sách Nhà Xuất Bản để đổ vào dropdown
    };
  },
  methods: {
    async fetchNXB() {
      // Lấy danh sách NXB thực tế từ backend
      try {
        const response = await axios.get("http://localhost:3000/api/nxb");
        this.dsNXB = (response.data || []).map((nxb) => ({
          _id: nxb._id ? nxb._id.toString() : String(nxb._id),
          TenNXB: nxb.TenNXB || "",
        }));
      } catch (error) {
        console.error("Lỗi khi tải danh sách NXB:", error);
        this.dsNXB = [];
      }
    },
    onFileChange(e) {
      const file = e.target.files && e.target.files[0];
      // Revoke previous preview URL if any
      if (this.imagePreview) {
        URL.revokeObjectURL(this.imagePreview);
        this.imagePreview = null;
      }
      this.imageFile = file || null;
      if (this.imageFile) {
        this.imagePreview = URL.createObjectURL(this.imageFile);
      }
    },
    async addProduct() {
      try {
        const formData = new FormData();
        formData.append("TenSach", this.sach.TenSach);
        formData.append("DonGia", this.sach.DonGia ?? "");
        formData.append("TacGia", this.sach.TacGia);
        formData.append("NamXuatBan", this.sach.NamXuatBan ?? "");
        formData.append("MaNXB", this.sach.MaNXB);
        formData.append("SoQuyen", this.sach.SoQuyen ?? "");

        if (this.imageFile) {
          // Key must match the backend field name 'hinhAnh'
          formData.append("hinhAnh", this.imageFile);
        }

        const response = await axios.post(
          "http://localhost:3000/api/admin/sach",
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        if (response.status === 201) {
          alert("Thêm sách thành công!");
          // If backend returned HinhAnh (full URL), set it so preview/next pages show it
          if (response.data?.HinhAnh) {
            this.sach.HinhAnh = response.data.HinhAnh;
          }
          this.sach = {
            TenSach: "",
            HinhAnh: "",
            DonGia: null,
            TacGia: "",
            NamXuatBan: null,
            MaNXB: "",
            SoQuyen: null,
          };
          this.imageFile = null;
          if (this.imagePreview) {
            URL.revokeObjectURL(this.imagePreview);
            this.imagePreview = null;
          }
          if (this.$refs.fileInput) this.$refs.fileInput.value = null;
          this.$router.push({ name: "admin-products-sach" });
        }
      } catch (error) {
        alert(
          "Lỗi khi thêm sách: " +
            (error.response?.data?.message || error.message)
        );
        console.error("Lỗi API thêm sách:", error);
      }
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchNXB(); // Tải danh sách NXB khi component được tạo
  },
  beforeUnmount() {
    if (this.imagePreview) URL.revokeObjectURL(this.imagePreview);
  },
};
</script>

<style scoped>
/* Style tổng thể */
.product-add-page {
  min-height: 100vh;
  background-color: #f9f9f9;
}
/* Style Navbar (để nhất quán) */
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

/* Style cho Card Form */
.card {
  border: 1px solid #ddd;
  border-radius: 8px;
}
h3 {
  color: #4caf50; /* Màu xanh lá cho tiêu đề (như mẫu) */
  font-weight: bold;
}
/* Màu nút Thêm Sách */
.btn-info {
  background-color: #5bc0de;
  border-color: #5bc0de;
  color: white;
}
.btn-info:hover {
  background-color: #31b0d5;
  border-color: #31b0d5;
}

/* Style cho label giống mẫu */
.form-label {
  font-weight: 500;
}
</style>
