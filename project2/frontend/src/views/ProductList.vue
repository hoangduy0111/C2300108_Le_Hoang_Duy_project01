<template>
  <div class="product-list-page">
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

    <div
      class="container-fluid py-4"
      style="background-color: #f9f9f9; min-height: calc(100vh - 56px)"
    >
      <div class="row justify-content-center">
        <div class="col-md-10 col-lg-8">
          <div class="input-group mb-4">
            <input
              type="text"
              class="form-control"
              placeholder="Nhập tên sách cần tìm"
              v-model="searchTerm"
            />
            <button class="btn btn-info" type="button" @click="searchProducts">
              Tìm kiếm
            </button>
          </div>

          <h4
            class="text-center mb-4"
            style="color: #4caf50; font-weight: bold"
          >
            DANH SÁCH SẢN PHẨM
          </h4>

          <div class="row">
            <div class="col-md-7">
              <div class="list-group shadow-sm mb-3">
                <div
                  class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                  v-for="sach in filteredSachList"
                  :key="sach._id"
                  :class="{
                    'active-sach':
                      selectedSach && selectedSach._id === sach._id,
                  }"
                  @click="selectSach(sach)"
                >
                  <span class="product-info">{{ sach.TenSach }}</span>

                  <button
                    class="btn btn-sm delete-btn"
                    @click.stop="deleteProduct(sach._id)"
                  >
                    <i class="bi bi-trash-fill"></i>
                  </button>
                </div>

                <div
                  v-if="filteredSachList.length === 0 && !loading"
                  class="list-group-item text-center text-muted"
                >
                  Không tìm thấy sách nào phù hợp.
                </div>
                <div v-if="loading" class="list-group-item text-center">
                  Đang tải dữ liệu...
                </div>
              </div>
            </div>

            <div class="col-md-5">
              <div class="card p-3 shadow-sm" v-if="selectedSach">
                <h5 class="text-secondary">Chi tiết sản phẩm</h5>
                <hr />

                <div class="text-center mb-3">
                  <img
                    :src="selectedSach.HinhAnh || '/placeholder.jpg'"
                    alt="Ảnh bìa"
                    class="img-fluid detail-img"
                  />
                </div>

                <p><strong>Tên sách:</strong> {{ selectedSach.TenSach }}</p>
                <p><strong>Tác giả:</strong> {{ selectedSach.TacGia }}</p>
                <p>
                  <strong>Giá:</strong>
                  <span class="text-danger fw-bold">{{
                    formatCurrency(selectedSach.DonGia)
                  }}</span>
                </p>
                <p><strong>Năm XB:</strong> {{ selectedSach.NamXuatBan }}</p>
                <p><strong>NXB:</strong> {{ getTenNXB(selectedSach.MaNXB) }}</p>
                <p><strong>Số quyển:</strong> {{ selectedSach.SoQuyen }}</p>

                <button
                  class="btn btn-sm btn-outline-success mt-2"
                  @click="editProduct(selectedSach._id)"
                >
                  <i class="bi bi-pencil-square me-1"></i> Chỉnh sửa
                </button>
              </div>
              <div class="card p-3 text-center text-muted" v-else>
                Chọn một cuốn sách để xem chi tiết.
              </div>
            </div>
          </div>

          <button class="btn btn-info mt-4" @click="goToAddProduct">
            Thêm sản phẩm
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "ProductList",
  data() {
    return {
      sachList: [],
      dsNXB: [], // Để tra cứu Tên NXB
      searchTerm: "",
      loading: false,
      selectedSach: null, // Sách được chọn để hiển thị chi tiết
    };
  },
  computed: {
    filteredSachList() {
      if (!this.searchTerm) {
        return this.sachList;
      }
      const searchLower = this.searchTerm.toLowerCase();
      return this.sachList.filter(
        (sach) =>
          sach.TenSach.toLowerCase().includes(searchLower) ||
          sach.TacGia.toLowerCase().includes(searchLower)
      );
    },
  },
  methods: {
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    getTenNXB(maNXB) {
      const nxb = this.dsNXB.find((n) => n._id === maNXB);
      return nxb ? nxb.TenNXB : "Không rõ";
    },
    selectSach(sach) {
      this.selectedSach = sach;
    },
    async fetchNXB() {
      try {
        const response = await axios.get("http://localhost:3000/api/nxb");
        this.dsNXB = response.data.map((nxb) => ({
          ...nxb,
          _id: nxb._id.toString(),
        })); // Đảm bảo _id là string
      } catch (error) {
        console.error("Lỗi khi tải danh sách NXB:", error);
      }
    },
    async fetchSachList() {
      this.loading = true;
      try {
        // Tải danh sách sách
        const response = await axios.get("http://localhost:3000/api/sach");
        this.sachList = response.data;

        // Chuyển đổi MaNXB trong sách thành string để khớp với dsNXB
        this.sachList.forEach((s) => {
          if (s.MaNXB && typeof s.MaNXB === "object" && s.MaNXB.toString) {
            s.MaNXB = s.MaNXB.toString();
          }
        });
      } catch (error) {
        console.error("Lỗi khi tải danh sách sách:", error);
        alert("Không thể tải danh sách sách từ server.");
      } finally {
        this.loading = false;
      }
    },
    searchProducts() {
      // Tự động lọc qua computed property
      if (this.filteredSachList.length > 0) {
        this.selectSach(this.filteredSachList[0]); // Tự động chọn mục đầu tiên
      } else {
        this.selectedSach = null;
      }
    },
    goToAddProduct() {
      this.$router.push({ name: "admin-product-add" });
    },
    editProduct(id) {
      this.$router.push({ name: "admin-product-edit", params: { id } });
    },
    async deleteProduct(id) {
      if (confirm("Bạn có chắc chắn muốn xóa cuốn sách này?")) {
        try {
          await axios.delete(`http://localhost:3000/api/admin/sach/${id}`);
          alert("Xóa sách thành công!");
          this.sachList = this.sachList.filter((sach) => sach._id !== id);
          if (this.selectedSach && this.selectedSach._id === id) {
            this.selectedSach = null; // Bỏ chọn chi tiết nếu sách bị xóa
          }
        } catch (error) {
          alert("Lỗi khi xóa sách!");
          console.error("Lỗi xóa sách:", error);
        }
      }
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchNXB();
    this.fetchSachList();
  },
};
</script>

<style scoped>
/* Tái sử dụng style từ ProductList cũ */
.product-list-page {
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
.btn-info {
  background-color: #5bc0de;
  border-color: #5bc0de;
  color: white;
}
.delete-btn {
  background-color: transparent;
  border: none;
  color: #dc3545; /* Màu đỏ cho icon thùng rác */
  padding: 0;
  font-size: 1.2rem;
}
.delete-btn:hover {
  color: #c82333;
}
.list-group-item:hover {
  background-color: #e9ecef;
  cursor: pointer;
}
/* Highlight khi chọn sách */
.active-sach {
  background-color: #5bc0de !important;
  color: white !important;
  border-color: #5bc0de !important;
}
.active-sach .delete-btn {
  color: white !important;
}
/* Chi tiết sản phẩm */
.detail-img {
  max-height: 200px;
  object-fit: contain;
  width: auto;
  border: 1px solid #eee;
  padding: 5px;
  border-radius: 5px;
}
</style>
