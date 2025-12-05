<template>
  <div class="home-page">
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
              <router-link to="/" class="nav-link active"
                >TRANG CHỦ</router-link
              >
            </li>
            <li class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                THỂ LOẠI
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="#">Tiểu thuyết</a></li>
                <li><a class="dropdown-item" href="#">Khoa học</a></li>
                <li><a class="dropdown-item" href="#">Kinh tế</a></li>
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

          <router-link to="/cart" class="text-white nav-link me-3">
            <i class="bi bi-cart-fill me-1"></i>
            Giỏ hàng
            <span v-if="cartCount" class="badge bg-danger ms-1">{{
              cartCount
            }}</span>
          </router-link>

          <template v-if="user">
            <router-link to="/profile" class="text-white nav-link me-3">
              <i class="bi bi-person-circle me-1"></i> Hồ sơ
            </router-link>
            <span class="text-white nav-link me-3">
              Xin chào,
              {{ user.hoTen || user.HoTenDG || user.name || user.hoTenDG }}
            </span>
            <button class="btn btn-sm btn-outline-light me-3" @click="logout">
              Đăng xuất
            </button>
          </template>
          <template v-else>
            <router-link
              :to="{ name: 'user-login' }"
              class="text-white nav-link me-3"
            >
              <i class="bi bi-box-arrow-in-right me-1"></i> Đăng nhập
            </router-link>

            <router-link
              to="/register"
              class="text-white nav-link account-link"
            >
              <i class="bi bi-person-circle me-1"></i> Đăng ký
            </router-link>
          </template>
        </div>
      </div>
    </header>

    <div class="hero-banner mb-5">
      <img
        src="/banner-sach.jpg"
        alt="Thư viện sách"
        class="img-fluid w-100"
        style="max-height: 400px; object-fit: cover"
      />
    </div>

    <div class="container content-wrapper">
      <h5 class="text-center section-title mb-4">SÁCH MỚI CẬP NHẬT</h5>

      <div class="input-group mb-4 small-search-box mx-auto">
        <input
          type="text"
          class="form-control"
          placeholder="Nhập tên sách cần tìm"
          v-model="searchTermBottom"
        />
        <button class="btn btn-info" type="button" @click="searchBooksBottom">
          Tìm kiếm
        </button>
      </div>

      <div class="row">
        <div
          class="col-lg-3 col-md-4 col-sm-6 mb-4"
          v-for="sach in filteredBookList"
          :key="sach._id"
        >
          <div class="card h-100 product-card shadow-sm">
            <img
              :src="getImageUrl(sach.HinhAnh) || '/placeholder-sach.jpg'"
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
          v-if="bookList.length === 0 && !loading"
          class="text-center text-muted col-12"
        >
          Không tìm thấy sách nào.
        </div>
        <div v-if="loading" class="text-center col-12">Đang tải sách...</div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "HomePage",
  data() {
    return {
      searchTerm: "", // Tìm kiếm ở header
      searchTermBottom: "", // Tìm kiếm ở body
      bookList: [],
      loading: false,
      cartCount: 0,
      cartItems: [],
      user: null,
      categories: [
        // Dữ liệu mẫu cho Danh mục sản phẩm
        { name: "Quà tặng", image: "/cat1.jpg" },
        { name: "Túi xách", image: "/cat2.jpg" },
        { name: "Nguyên vật liệu", image: "/cat3.jpg" },
        { name: "Móc khóa", image: "/cat4.jpg" },
      ],
    };
  },
  methods: {
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    async fetchBooks() {
      this.loading = true;
      try {
        // Tái sử dụng API Lấy danh sách Sách (API 4)
        const response = await axios.get("http://localhost:3000/api/sach");
        this.bookList = response.data;
      } catch (error) {
        console.error("Lỗi khi tải sách:", error);
        this.bookList = []; // Xóa danh sách nếu lỗi
      } finally {
        this.loading = false;
      }
    },
    viewDetail(id) {
      // Chuyển hướng đến trang chi tiết sách
      this.$router.push({ name: "book-detail", params: { id } });
    },
    searchBooks() {
      // Logic tìm kiếm: Chuyển hướng đến trang kết quả tìm kiếm (nếu có) hoặc lọc tại chỗ
      alert(`Đang tìm kiếm sách với từ khóa: ${this.searchTerm}`);
      // Hiện tại, ta chỉ lọc sách theo `searchTermBottom` trong danh sách hiện có
      this.searchTermBottom = this.searchTerm;
    },
    searchBooksBottom() {
      // Trigger lọc sách
      this.searchTerm = this.searchTermBottom;
    },
    // Cần thêm computed property để lọc sách dựa trên searchTerm/searchTermBottom (tương tự ProductList)
    getImageUrl(src) {
      if (!src) return null;
      if (/^https?:\/\//i.test(src)) return src;
      // prefix backend origin
      return `http://localhost:3000${src}`;
    },
    loadCart() {
      try {
        const raw = localStorage.getItem("cart");
        const arr = raw ? JSON.parse(raw) : [];
        // Normalize common shapes: use SoLuongMuon or quantity
        this.cartItems = Array.isArray(arr) ? arr : [];
        this.cartCount = this.cartItems.reduce((s, it) => {
          return (
            s + (Number(it.SoLuongMuon || it.quantity || it.SoLuong || 1) || 0)
          );
        }, 0);
      } catch (e) {
        this.cartItems = [];
        this.cartCount = 0;
      }
    },
    loadUser() {
      try {
        const rawUser =
          localStorage.getItem("user") || localStorage.getItem("admin");
        this.user = rawUser ? JSON.parse(rawUser) : null;
      } catch (e) {
        this.user = null;
      }
    },
    logout() {
      localStorage.removeItem("user");
      localStorage.removeItem("admin");
      this.user = null;
      this.$router.push({ name: "home" });
    },
  },
  computed: {
    // Để lọc ngay trên trang chủ, ta có thể tạo computed property mới
    filteredBookList() {
      const term = (this.searchTerm || this.searchTermBottom).toLowerCase();
      if (!term) return this.bookList;
      return this.bookList.filter((sach) => {
        const ten = (sach.TenSach || "").toLowerCase();
        const tacgia = (sach.TacGia || "").toLowerCase();
        return ten.includes(term) || tacgia.includes(term);
      });
    },
  },
  watch: {
    // Quan sát và cập nhật khi một trong hai ô tìm kiếm thay đổi
    searchTerm() {
      // no-op; computed property drives displayed list
    },
    searchTermBottom() {
      // no-op
    },
  },
  mounted() {
    this.fetchBooks();
    this.loadCart();
    this.loadUser();
    window.addEventListener("storage", () => {
      this.loadCart();
      this.loadUser();
    });
  },
};
</script>

<style scoped>
/* Màu chủ đạo (Lấy từ màu xanh ngọc/xanh lá cây trong mẫu) */
:root {
  --primary-color: #3b9b9b;
  --secondary-color: #ffc107;
}

.home-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}
/* 1. HEADER */
.main-header {
  background-color: #3b9b9b; /* Màu xanh ngọc đậm */
  color: white;
  position: sticky;
  top: 0;
  z-index: 1000;
}
.logo-link {
  text-decoration: none;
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
.account-link {
  font-size: 0.9rem;
  font-weight: 500;
}
/* Thanh tìm kiếm Header */
.search-box {
  position: relative;
  width: 200px;
}
.search-box input {
  border-radius: 20px;
  padding-right: 40px;
  font-size: 0.9rem;
}
.search-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  color: #3b9b9b;
  border: none;
}

/* 2. BANNER */
.hero-banner {
  overflow: hidden;
}

/* 3. DANH MỤC */
.section-title {
  font-weight: bold;
  color: #3b9b9b;
  border-bottom: 2px solid #3b9b9b;
  display: inline-block;
  padding-bottom: 5px;
}
.category-item {
  padding: 15px;
  border-radius: 5px;
  background-color: white;
  cursor: pointer;
}
.category-img {
  height: 120px;
  object-fit: cover;
  border-radius: 5px;
}

/* 4. SẢN PHẨM SHOP */
.small-search-box {
  max-width: 400px;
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
  height: 3rem; /* Đảm bảo chiều cao đồng đều */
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
