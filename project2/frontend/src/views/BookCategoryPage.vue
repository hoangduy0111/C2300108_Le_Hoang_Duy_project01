<template>
  <div class="category-page">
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
                class="nav-link dropdown-toggle active"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                THỂ LOẠI
              </a>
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
                <li>
                  <router-link
                    :to="{
                      name: 'book-category',
                      params: { categoryName: 'KhoaHoc' },
                    }"
                    class="dropdown-item"
                    >Khoa học</router-link
                  >
                </li>
                <li>
                  <router-link
                    :to="{
                      name: 'book-category',
                      params: { categoryName: 'KinhTe' },
                    }"
                    class="dropdown-item"
                    >Kinh tế</router-link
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
              v-model="searchTerm"
            />
            <button class="btn search-btn" @click="searchBooks">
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
      <h4 class="text-center category-header mb-5">SẢN PHẨM SHOP</h4>
      <h5 class="text-center category-subtitle mb-4">
        Danh mục: <span class="text-info">{{ displayCategoryName }}</span>
      </h5>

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
          class="text-center text-muted col-12"
        >
          Không có sách nào trong danh mục **{{ displayCategoryName }}**.
        </div>
        <div v-if="loading" class="text-center col-12">Đang tải sách...</div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "BookCategoryPage",
  props: ["categoryName"], // Nhận tên danh mục từ route
  data() {
    return {
      searchTerm: "",
      bookList: [], // Danh sách sách đã được lọc theo danh mục
      allBooks: [], // Lưu trữ tất cả sách để lọc
      loading: false,
    };
  },
  computed: {
    // Chuyển đổi tên category (URL param) sang tên hiển thị
    displayCategoryName() {
      switch (this.categoryName) {
        case "TieuThuyet":
          return "Tiểu Thuyết";
        case "KhoaHoc":
          return "Khoa Học";
        case "KinhTe":
          return "Kinh Tế";
        default:
          return "Tất Cả Sách";
      }
    },
    // Lọc sách theo thanh tìm kiếm
    filteredBookList() {
      if (!this.searchTerm) {
        return this.bookList;
      }
      const termLower = this.searchTerm.toLowerCase();
      return this.bookList.filter(
        (sach) =>
          sach.TenSach.toLowerCase().includes(termLower) ||
          sach.TacGia.toLowerCase().includes(termLower)
      );
    },
  },
  watch: {
    // Gọi lại API khi tham số categoryName trên URL thay đổi
    categoryName: {
      immediate: true,
      handler(newCategory) {
        this.fetchBooksByCategory(newCategory);
      },
    },
  },
  methods: {
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    async fetchBooksByCategory(category) {
      this.loading = true;
      try {
        const response = await axios.get("http://localhost:3000/api/sach");
        this.allBooks = response.data;

        this.bookList = this.allBooks.filter((sach) => {
          return sach.MaNXB;
        });
      } catch (error) {
        console.error(`Lỗi khi tải sách cho danh mục ${category}:`, error);
        this.bookList = [];
      } finally {
        this.loading = false;
      }
    },
    viewDetail(id) {
      this.$router.push({ name: "book-detail", params: { id } });
    },
    searchBooks() {
      // Logic tìm kiếm
      if (this.searchTerm) {
        alert(`Đang tìm kiếm sách với từ khóa: ${this.searchTerm}`);
        // Việc lọc sẽ tự động diễn ra qua computed property
      }
    },
    logout() {
      // Giả lập đăng xuất
      alert("Đã đăng xuất!");
      this.$router.push({ name: "home" });
    },
  },
};
</script>

<style scoped>
/* Tái sử dụng style từ HomePage.vue */
:root {
  --primary-color: #3b9b9b;
  --secondary-color: #ffc107;
}
.main-header {
  background-color: #3b9b9b; /* Màu xanh ngọc đậm */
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
  margin-right: 15px;
  font-size: 0.95rem;
}
.main-nav .nav-link.active,
.main-nav .nav-link:hover {
  border-bottom: 2px solid #ffc107;
}

/* Phần tiêu đề Danh mục */
.category-header {
  font-weight: bold;
  color: #4caf50; /* Màu xanh lá nổi bật */
}
.category-subtitle {
  color: #3b9b9b;
  font-size: 1.3rem;
  font-weight: bold;
}
.category-subtitle span {
  color: #dc3545; /* Màu đỏ cho tên danh mục */
}

/* Card sản phẩm (Tái sử dụng từ HomePage) */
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
