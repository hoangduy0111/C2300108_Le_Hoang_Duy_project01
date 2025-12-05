<template>
  <div class="book-detail-page">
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
          <router-link to="/register" class="text-white nav-link account-link">
            <i class="bi bi-person-circle me-1"></i> Đăng ký
          </router-link>
        </div>
      </div>
    </header>

    <div class="container py-5 content-wrapper">
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-2">Đang tải chi tiết sách...</p>
      </div>

      <div v-else-if="error" class="text-center py-5">
        <div class="alert alert-danger">{{ error }}</div>
        <router-link to="/" class="btn btn-primary"
          >Quay về Trang chủ</router-link
        >
      </div>

      <div v-else class="detail-card p-4 shadow-lg">
        <h3 class="product-name mb-4">{{ book.TenSach }}</h3>

        <div class="row">
          <div class="col-md-5 mb-4">
            <img
              :src="book.HinhAnh || '/placeholder-sach.jpg'"
              :alt="book.TenSach"
              class="img-fluid book-image shadow-sm"
            />
          </div>

          <div class="col-md-7">
            <div class="row info-box">
              <div class="col-md-6 info-col">
                <p class="detail-label">Giá (Đăt cọc/Phí mượn):</p>
                <h4 class="detail-value price-text mb-3">
                  {{ formatCurrency(book.DonGia) }}
                </h4>

                <p class="detail-label">Tác giả:</p>
                <p class="detail-value">{{ book.TacGia || "Đang cập nhật" }}</p>

                <p class="detail-label">Nhà xuất bản:</p>
                <p class="detail-value">
                  {{ (book.NXB && book.NXB.TenNXB) || "Chưa rõ" }}
                </p>

                <p class="detail-label">Thể loại:</p>
                <p class="detail-value">
                  {{ book.TheLoai || "Chưa phân loại" }}
                </p>
              </div>

              <div class="col-md-6 info-col">
                <p class="detail-label description-label">Mô tả sản phẩm:</p>
                <p class="detail-description">
                  {{ book.MoTa || "Sản phẩm chưa có mô tả chi tiết." }}
                </p>

                <p class="note-text">
                  <i class="bi bi-info-circle-fill"></i> Sách này đang có sẵn để
                  mượn.
                </p>
              </div>
            </div>

            <hr />

            <div class="purchase-area mt-4">
              <p class="detail-label">Số lượng:</p>
              <input
                type="number"
                class="form-control quantity-input mb-3"
                v-model.number="soLuongMuon"
                min="1"
                :max="book.SoLuong"
                :disabled="book.SoLuong === 0"
              />

              <button
                class="btn add-to-cart-btn w-100"
                @click="addToCart"
                :disabled="book.SoLuong === 0"
              >
                <i class="bi bi-bag-plus-fill me-2"></i> Thêm vào Giỏ hàng
              </button>

              <div v-if="book.SoLuong === 0" class="alert alert-warning mt-3">
                Xin lỗi, sách này hiện đã hết.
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
  name: "BookDetail",
  props: ["id"], // Nhận ID sách từ route
  data() {
    return {
      book: null,
      loading: true,
      error: null,
      soLuongMuon: 1, // Số lượng độc giả muốn mượn/thêm vào giỏ
    };
  },
  methods: {
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    async fetchBookDetail() {
      this.loading = true;
      this.error = null;
      try {
        // Tái sử dụng API Lấy chi tiết 1 Sách (API 5)
        const response = await axios.get(
          `http://localhost:3000/api/sach/${this.id}`
        );
        // Normalize book object so template access is safe
        this.book = response.data || {};
        if (!this.book.NXB) this.book.NXB = {};

        // Khởi tạo số lượng mượn
        if (this.book.SoLuong > 0) {
          this.soLuongMuon = 1;
        } else {
          this.soLuongMuon = 0;
        }
      } catch (err) {
        console.error("Lỗi khi tải chi tiết sách:", err);
        this.error = "Không tìm thấy sách này hoặc lỗi kết nối server.";
        this.book = null;
      } finally {
        this.loading = false;
      }
    },
    addToCart() {
      if (
        !this.book ||
        (this.book.SoLuong !== undefined && this.book.SoLuong === 0)
      )
        return;

      const available = this.book.SoLuong || this.book.SoLuongTonKho || 9999;
      if (this.soLuongMuon > available) {
        alert(`Chỉ còn ${available} cuốn sách này. Vui lòng giảm số lượng.`);
        return;
      }

      // Thêm vào giỏ hàng lưu trong localStorage - chuẩn hóa schema
      try {
        const raw = localStorage.getItem("cart");
        const cart = raw ? JSON.parse(raw) : [];

        const findIndex = cart.findIndex(
          (it) => String(it.MaSach || it.id) === String(this.book._id)
        );

        const newItem = {
          MaSach: String(this.book._id),
          TenSach: this.book.TenSach,
          HinhAnh: this.book.HinhAnh || null,
          DonGia: this.book.DonGia || 0,
          SoLuongMuon: Number(this.soLuongMuon),
          SoLuongTonKho: available,
        };

        if (findIndex !== -1) {
          // tăng số lượng
          cart[findIndex].SoLuongMuon =
            (cart[findIndex].SoLuongMuon || cart[findIndex].quantity || 0) +
            Number(this.soLuongMuon);
        } else {
          cart.push(newItem);
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        alert(
          `Đã thêm ${this.soLuongMuon} cuốn "${this.book.TenSach}" vào giỏ hàng!`
        );
      } catch (e) {
        console.error("Lỗi khi lưu giỏ hàng:", e);
        alert("Không thể thêm vào giỏ hàng. Vui lòng thử lại.");
      }

      // Quay về trang chủ
      this.$router.push({ name: "home" });
    },
  },
  mounted() {
    this.fetchBookDetail();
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
.content-wrapper {
  min-height: calc(100vh - 56px);
  background-color: #f8f9fa;
}

/* Style cho Trang Chi tiết */
.detail-card {
  background-color: white;
  border-radius: 8px;
}
.product-name {
  font-weight: bold;
  color: #3b9b9b;
  border-bottom: 2px solid #eee;
  padding-bottom: 10px;
}
.book-image {
  border-radius: 8px;
  object-fit: cover;
  height: 400px; /* Chiều cao cố định cho ảnh */
  width: 100%;
}

.detail-label {
  font-size: 0.9rem;
  color: #6c757d;
  margin-bottom: 2px;
}
.detail-value {
  font-weight: 500;
  margin-bottom: 15px;
  font-size: 1.1rem;
}
.price-text {
  color: #dc3545;
  font-weight: bold;
  font-size: 1.6rem !important;
}

/* Mô tả */
.description-label {
  font-weight: bold;
  font-size: 1.1rem;
  color: #3b9b9b;
  margin-top: 5px;
}
.detail-description {
  white-space: pre-wrap; /* Giữ định dạng xuống dòng trong mô tả */
}
.note-text {
  font-size: 0.9rem;
  color: #4caf50;
  font-style: italic;
  margin-top: 15px;
}

/* Mượn sách/Giỏ hàng */
.quantity-input {
  max-width: 100px;
  text-align: center;
}
.add-to-cart-btn {
  background-color: #ffc107; /* Màu vàng cam theo mẫu */
  border-color: #ffc107;
  color: white;
  font-weight: bold;
  padding: 10px;
  font-size: 1.1rem;
}
.add-to-cart-btn:hover {
  background-color: #e0a800;
  border-color: #e0a800;
}
</style>
