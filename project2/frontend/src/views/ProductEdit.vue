<template>
  <div class="product-edit-page">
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
              CHỈNH SỬA SÁCH
            </h3>

            <div
              v-if="successMessage"
              class="alert alert-success d-flex align-items-center mb-3"
            >
              <i class="bi bi-check-circle-fill me-2"></i>
              {{ successMessage }}
            </div>

            <form @submit.prevent="updateProduct">
              <div class="mb-3">
                <label for="tenSach" class="form-label">Tên sách</label>
                <input
                  type="text"
                  class="form-control"
                  id="tenSach"
                  v-model="sach.TenSach"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="hinhAnh" class="form-label"
                  >Ảnh bìa (tải lên)</label
                >
                <input
                  type="file"
                  class="form-control"
                  id="hinhAnh"
                  ref="fileInput"
                  @change="onFileChange"
                  accept="image/*"
                />
                <div v-if="sach.HinhAnh" class="mt-2">
                  <small>Ảnh hiện tại:</small>
                  <div>
                    <img
                      :src="sach.HinhAnh"
                      alt="cover"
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
                  v-model="sach.SoQuyen"
                  required
                  min="1"
                />
              </div>

              <button
                type="submit"
                class="btn btn-primary w-100 mt-3"
                style="background-color: #5bc0de; border-color: #5bc0de"
              >
                Cập nhật sản phẩm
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
  name: "ProductEdit",
  props: ["id"], // Nhận ID sách từ router params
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
      dsNXB: [],
      imageFile: null,
      successMessage: "",
    };
  },
  methods: {
    async fetchNXB() {
      // Tải danh sách NXB từ backend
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
    async fetchSachData() {
      // Tải dữ liệu sách hiện tại bằng ID từ params
      try {
        const response = await axios.get(
          `http://localhost:3000/api/sach/${this.id}`
        );
        const data = response.data;

        // Ánh xạ dữ liệu nhận được vào form
        this.sach = {
          TenSach: data.TenSach,
          HinhAnh: data.HinhAnh,
          DonGia: data.DonGia,
          TacGia: data.TacGia,
          NamXuatBan: data.NamXuatBan,
          // Chuyển đổi MaNXB từ ObjectId sang string để gán vào select
          MaNXB: data.MaNXB ? data.MaNXB.toString() : "",
          SoQuyen: data.SoQuyen,
        };
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu sách:", error);
        alert("Không tìm thấy sách hoặc lỗi server.");
        this.$router.push({ name: "admin-products-sach" });
      }
    },
    onFileChange(e) {
      const file = e.target.files && e.target.files[0];
      this.imageFile = file || null;
    },
    getImageUrl(src) {
      if (!src) return src;
      // If already absolute URL, return as-is
      if (/^https?:\/\//i.test(src)) return src;
      // Otherwise prefix backend origin (adjust if your backend runs elsewhere)
      return `http://localhost:3000${src}`;
    },
    async updateProduct() {
      this.successMessage = "";
      try {
        // If user selected a new file, send multipart/form-data
        let response;
        if (this.imageFile) {
          const formData = new FormData();
          formData.append("TenSach", this.sach.TenSach);
          formData.append("DonGia", this.sach.DonGia ?? "");
          formData.append("TacGia", this.sach.TacGia);
          formData.append("NamXuatBan", this.sach.NamXuatBan ?? "");
          formData.append("MaNXB", this.sach.MaNXB);
          formData.append("SoQuyen", this.sach.SoQuyen ?? "");
          // append HinhAnh file with field name 'hinhAnh'
          formData.append("hinhAnh", this.imageFile);

          response = await axios.put(
            `http://localhost:3000/api/admin/sach/${this.id}`,
            formData,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
        } else {
          // No file selected: send JSON as before
          response = await axios.put(
            `http://localhost:3000/api/admin/sach/${this.id}`,
            this.sach
          );
        }

        if (response.status === 200) {
          this.successMessage = "Chỉnh sửa sản phẩm thành công";
          // Tự động ẩn thông báo sau 3 giây
          setTimeout(() => (this.successMessage = ""), 3000);
        }
      } catch (error) {
        alert(
          "Lỗi khi cập nhật sách: " +
            (error.response?.data?.message || error.message)
        );
        console.error("Lỗi API cập nhật sách:", error);
      }
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchNXB();
    this.fetchSachData();
  },
};
</script>

<style scoped>
/* Tái sử dụng style từ ProductAdd */
.product-edit-page {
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
h3 {
  color: #4caf50;
  font-weight: bold;
}
.btn-primary {
  background-color: #5bc0de;
  border-color: #5bc0de;
}
.btn-primary:hover {
  background-color: #31b0d5;
  border-color: #31b0d5;
}
.alert-success {
  border-left: 5px solid #4caf50;
  color: #155724;
  background-color: #d4edda;
  border-color: #c3e6cb;
}
</style>
