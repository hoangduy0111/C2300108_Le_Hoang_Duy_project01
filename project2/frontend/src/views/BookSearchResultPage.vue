<template>
  <div class="search-result-page">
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
              <ul class="dropdown-menu">
                <li>
                  <router-link
                    :to="{
                      name: 'book-category',
                      params: { categoryName: 'TieuThuyet' },
                    }"
                    class="dropdown-item"
                    >Tiểu thuyết</router-link
                  >
                </li>
              </ul>
            </li>
            <li class="nav-item">
              <router-link to="/contact" class="nav-link">LIÊN HỆ</router-link>
            </li>
          </ul>
        </nav>

        <div class="d-flex align-items-center">
          <div class="search-box me-3">
            <input
              type="text"
              class="form-control"
              placeholder="Tìm kiếm"
              v-model="internalSearchTerm"
              @keyup.enter="performSearch"
            />
            <button class="btn search-btn" @click="performSearch">
              <i class="bi bi-search"></i>
            </button>
          </div>
          <router-link to="/register" class="text-white nav-link account-link">
            <i class="bi bi-person-circle me-1"></i> Đăng ký
          </router-link>
        </div>
      </div>
    </header>

    <div class="container content-wrapper py-5">
      <div class="large-search-bar mx-auto mb-5">
        <div class="input-group">
          <input
            type="text"
            class="form-control large-input"
            placeholder="Nhập sách cần tìm"
            v-model="internalSearchTerm"
            @keyup.enter="performSearch"
          />
          <button
            class="btn btn-info large-search-btn"
            type="button"
            @click="performSearch"
          >
            Tìm kiếm
          </button>
        </div>
      </div>

      <h5 class="text-center section-title mb-4">SẢN PHẨM SHOP</h5>
      <p class="text-center text-muted mb-4" v-if="searchTerm">
        Hiển thị kết quả tìm kiếm cho: **{{ searchTerm }}**
      </p>

      <div class="row">
        <div
          class="col-lg-3 col-md-4 col-sm-6 mb-4"
          v-for="sach in filteredBookList"
          :key="sach._id"
        >
          <div class="card h-100 product-card shadow-sm">
            <img
              :src="sach.HinhAnh || '/placeholder-sach.jpg'"
              class="card-img-top"
              alt="Ảnh sách"
              @click="viewDetail(sach._id)"
            />

            <div class="card-body text-center">
              <h6 class="card-title book-title" @click="viewDetail(sach._id)">
                {{ sach.TenSach }}
              </h6>
              <p class="card-text price-text">
                {{ formatCurrency(sach.DonGia) }}
              </p>
            </div>

            <div class="card-footer text-center">
              <button
                class="btn btn-sm btn-warning view-detail-btn"
                @click="viewDetail(sach._id)"
              >
                Xem thêm
              </button>
            </div>
          </div>
        </div>

        <div
          v-if="filteredBookList.length === 0 && !loading"
          class="text-center text-muted col-12 py-5"
        >
          Không tìm thấy sách nào phù hợp với từ khóa **{{ searchTerm }}**.
        </div>
        <div v-if="loading" class="text-center col-12 py-5">
          Đang tải kết quả...
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "BookSearchResultPage",
  props: ["searchTerm"], // Nhận từ khóa tìm kiếm từ route
  data() {
    return {
      internalSearchTerm: this.searchTerm || "", // Dùng cho input fields
      allBooks: [], // Danh sách tất cả sách
      loading: false,
    };
  },
  computed: {
    // Lọc sách dựa trên từ khóa tìm kiếm (internalSearchTerm)
    filteredBookList() {
      const term = this.searchTerm ? this.searchTerm.toLowerCase() : "";
      if (!term) {
        // Nếu không có từ khóa, có thể hiển thị tất cả hoặc không hiển thị gì
        return [];
      }

      return this.allBooks.filter(
        (sach) =>
          sach.TenSach.toLowerCase().includes(term) ||
          (sach.TacGia && sach.TacGia.toLowerCase().includes(term))
      );
    },
  },
  watch: {
    // Cập nhật internalSearchTerm khi route param thay đổi
    searchTerm(newVal) {
      this.internalSearchTerm = newVal || "";
      this.fetchBooks(); // Tải lại dữ liệu (nếu cần)
    },
  },
  methods: {
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    async fetchBooks() {
      this.loading = true;
      try {
        // Tải tất cả sách (hoặc API tìm kiếm nếu Backend hỗ trợ)
        const response = await axios.get("http://localhost:3000/api/sach");
        this.allBooks = response.data;
      } catch (error) {
        console.error("Lỗi khi tải sách:", error);
        this.allBooks = [];
      } finally {
        this.loading = false;
      }
    },
    performSearch() {
      if (this.internalSearchTerm) {
        // Chuyển hướng đến route tìm kiếm mới để cập nhật URL và reload component (qua watcher)
        this.$router
          .push({
            name: "book-search-results",
            params: { searchTerm: this.internalSearchTerm },
          })
          .catch(() => {}); // Bắt lỗi navigation dư thừa nếu param không đổi
      } else {
        // Nếu không có từ khóa, chuyển hướng về trang chủ hoặc xóa kết quả
        this.$router.push({ name: "home" });
      }
    },
    viewDetail(id) {
      this.$router.push({ name: "book-detail", params: { id } });
    },
  },
  mounted() {
    this.fetchBooks();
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

/* Thanh tìm kiếm lớn (theo mẫu Hình 24) */
.large-search-bar {
  max-width: 700px;
}
.large-input {
  border-radius: 25px 0 0 25px;
  padding: 10px 20px;
  font-size: 1rem;
}
.large-search-btn {
  background-color: #5bc0de;
  border-color: #5bc0de;
  color: white;
  font-weight: bold;
  border-radius: 0 25px 25px 0;
}
.large-search-btn:hover {
  background-color: #31b0d5;
  border-color: #31b0d5;
}

/* Phần sản phẩm */
.section-title {
  font-weight: bold;
  color: #3b9b9b;
  border-bottom: 2px solid #3b9b9b;
  display: inline-block;
  padding-bottom: 5px;
}
.product-card {
  border: 1px solid #eee;
}
.product-card:hover {
  border: 1px solid #3b9b9b;
  transform: translateY(-3px);
  transition: all 0.3s;
}
.card-img-top {
  height: 200px;
  object-fit: cover;
  cursor: pointer;
}
.book-title {
  font-size: 1rem;
  height: 3rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  cursor: pointer;
}
.price-text {
  color: #dc3545;
  font-weight: bold;
}
.view-detail-btn {
  background-color: #ffc107;
  border-color: #ffc107;
  color: white;
  font-weight: bold;
}
</style>
