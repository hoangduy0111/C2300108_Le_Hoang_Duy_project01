<template>
  <div class="cart-page">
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
          <router-link to="/cart" class="text-white ms-3 cart-icon">
            <i class="bi bi-bag-fill"></i>
            <span class="badge bg-danger rounded-pill cart-count">{{
              totalQuantity
            }}</span>
          </router-link>
        </div>
      </div>
    </header>

    <div class="container py-5 content-wrapper">
      <div v-if="errorMessage" class="alert alert-danger error-alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage }}
      </div>

      <div class="cart-box p-4 shadow-lg">
        <h3 class="text-center mb-4 cart-header">GIỎ HÀNG CỦA BẠN</h3>

        <div
          v-if="cartItems.length === 0"
          class="text-center empty-cart-message py-5"
        >
          <i class="bi bi-bag-x display-4 text-muted mb-3"></i>
          <p class="h5 text-muted">Giỏ hàng của bạn đang trống.</p>
          <p class="text-secondary">
            Vui lòng quay lại
            <router-link to="/" class="text-info">Trang chủ</router-link> để
            chọn sách.
          </p>
        </div>

        <div v-else>
          <div class="table-responsive">
            <table class="table align-middle cart-table">
              <thead class="table-info">
                <tr>
                  <th>Tên sản phẩm</th>
                  <th style="width: 150px">Hình ảnh</th>
                  <th class="text-end" style="width: 120px">Giá</th>
                  <th class="text-center" style="width: 150px">Số lượng</th>
                  <th class="text-center" style="width: 100px">Quản lý</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in cartItems" :key="index">
                  <td>
                    <router-link
                      :to="{ name: 'book-detail', params: { id: item.MaSach } }"
                      class="book-name-link"
                      >{{ item.TenSach }}</router-link
                    >
                  </td>
                  <td>
                    <img
                      :src="item.HinhAnh || '/placeholder-sach.jpg'"
                      :alt="item.TenSach"
                      class="img-fluid cart-img"
                    />
                  </td>
                  <td class="text-end price-cell">
                    {{ formatCurrency(item.DonGia) }}
                  </td>
                  <td class="text-center">
                    <div class="input-group quantity-control mx-auto">
                      <button
                        class="btn btn-sm btn-outline-secondary"
                        type="button"
                        @click="
                          updateQuantity(item.MaSach, item.SoLuongMuon - 1)
                        "
                      >
                        -
                      </button>
                      <input
                        type="text"
                        class="form-control form-control-sm text-center"
                        :value="item.SoLuongMuon"
                        readonly
                      />
                      <button
                        class="btn btn-sm btn-outline-secondary"
                        type="button"
                        @click="
                          updateQuantity(item.MaSach, item.SoLuongMuon + 1)
                        "
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td class="text-center">
                    <button
                      class="btn btn-sm btn-danger delete-btn"
                      @click="removeItem(item.MaSach)"
                    >
                      <i class="bi bi-trash-fill"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            class="cart-footer mt-4 d-flex justify-content-between align-items-center"
          >
            <button
              class="btn btn-sm btn-danger remove-all-btn"
              @click="removeAllItems"
            >
              Xóa tất cả
            </button>

            <div class="text-end total-area">
              <h4 class="total-text">
                TỔNG TIỀN:
                <span class="total-value">{{
                  formatCurrency(totalAmount)
                }}</span>
              </h4>

              <button
                class="btn btn-warning mt-3 order-btn"
                @click="showBorrowForm"
              >
                MƯỢN SÁCH
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Form Mượn Sách -->
    <div
      class="modal fade"
      id="borrowFormModal"
      tabindex="-1"
      aria-labelledby="borrowFormModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header" style="background-color: #3b9b9b">
            <h5 class="modal-title text-white" id="borrowFormModalLabel">
              <i class="bi bi-book me-2"></i>NHẬP THÔNG TIN MƯỢN SÁCH
            </h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitBorrowForm">
              <div class="mb-3">
                <label for="borrowDate" class="form-label"
                  >Ngày Mượn <span class="text-danger">*</span></label
                >
                <input
                  type="date"
                  class="form-control"
                  id="borrowDate"
                  v-model="borrowForm.borrowDate"
                  required
                />
              </div>

              <div class="mb-3">
                <label for="returnDate" class="form-label"
                  >Ngày Trả Dự Kiến <span class="text-danger">*</span></label
                >
                <input
                  type="date"
                  class="form-control"
                  id="returnDate"
                  v-model="borrowForm.returnDate"
                  required
                />
              </div>

              <div class="alert alert-info" role="alert">
                <i class="bi bi-info-circle me-2"></i>
                <strong>Lưu ý:</strong> Hạn trả không được vượt quá 30 ngày kể
                từ ngày mượn.
              </div>

              <div class="mb-3">
                <label class="form-label">Danh sách sách mượn:</label>
                <div class="table-responsive">
                  <table class="table table-sm table-bordered">
                    <thead class="table-light">
                      <tr>
                        <th>Tên Sách</th>
                        <th class="text-center" style="width: 80px">
                          Số Lượng
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(item, idx) in cartItems" :key="idx">
                        <td>{{ item.TenSach }}</td>
                        <td class="text-center">{{ item.SoLuongMuon }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div v-if="errorMessage" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                {{ errorMessage }}
              </div>

              <div class="modal-footer">
                <button
                  type="button"
                  class="btn btn-secondary"
                  data-bs-dismiss="modal"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  class="btn btn-success"
                  :disabled="isSubmitting"
                >
                  <i class="bi bi-check-lg me-2"></i>
                  {{ isSubmitting ? "Đang xử lý..." : "Gửi Yêu Cầu" }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Giả định giỏ hàng được quản lý trong localStorage (tương tự như API/Vuex trong dự án lớn)
import axios from "axios";

export default {
  name: "CartPage",
  data() {
    return {
      cartItems: [],
      errorMessage: null,
      borrowForm: {
        borrowDate: "",
        returnDate: "",
      },
      isSubmitting: false,
    };
  },
  computed: {
    totalAmount() {
      // Tính tổng tiền (phí đặt cọc/mượn)
      return this.cartItems.reduce(
        (total, item) => total + item.DonGia * item.SoLuongMuon,
        0
      );
    },
    totalQuantity() {
      // Tính tổng số lượng sách
      return this.cartItems.reduce(
        (total, item) => total + item.SoLuongMuon,
        0
      );
    },
  },
  methods: {
    getBootstrapModal(elementId) {
      try {
        const element = document.getElementById(elementId);
        if (!element) return null;

        // Thử lấy từ window.bootstrap trước
        if (window.bootstrap && window.bootstrap.Modal) {
          return new window.bootstrap.Modal(element, {
            backdrop: "static",
            keyboard: false,
          });
        }

        console.warn("Bootstrap.Modal not available");
        return null;
      } catch (err) {
        console.error("Error getting modal:", err);
        return null;
      }
    },
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    loadCart() {
      // Tải giỏ hàng từ localStorage và chuẩn hoá cấu trúc
      try {
        const raw = localStorage.getItem("cart");
        if (raw) {
          const parsed = JSON.parse(raw);
          // Normalize each item to expected fields: MaSach, TenSach, HinhAnh, DonGia, SoLuongMuon, SoLuongTonKho
          this.cartItems = (parsed || []).map((it) => {
            // If item already uses new schema, keep it
            if (it.MaSach || it.TenSach) {
              return {
                MaSach: String(it.MaSach || it.id || it.MaSach),
                TenSach: it.TenSach || it.title || it.TenSach,
                HinhAnh: it.HinhAnh || it.hinhAnh || null,
                DonGia: it.DonGia || it.price || 0,
                SoLuongMuon: Number(it.SoLuongMuon || it.quantity || 1),
                SoLuongTonKho: Number(it.SoLuongTonKho || it.SoLuong || 9999),
              };
            }
            // Fallback: map common keys
            return {
              MaSach: String(it.id || it.MaSach || null),
              TenSach: it.title || it.TenSach || "",
              HinhAnh: it.hinhAnh || it.HinhAnh || null,
              DonGia: it.price || it.DonGia || 0,
              SoLuongMuon: Number(it.quantity || it.SoLuongMuon || 1),
              SoLuongTonKho: Number(it.SoLuongTonKho || it.SoLuong || 9999),
            };
          });
        } else {
          this.cartItems = this.getSampleCartData(); // Dữ liệu mẫu nếu trống
        }
      } catch (e) {
        console.error("Lỗi khi đọc giỏ hàng từ localStorage:", e);
        this.cartItems = this.getSampleCartData();
      }
    },
    getSampleCartData() {
      // Trả về dữ liệu mẫu để mô phỏng giỏ hàng có sản phẩm (dựa trên Hình b100c6.png)
      // Trong dự án thực tế, bạn sẽ gọi API để lấy thông tin sách
      if (this.$route.query.sample === "full") {
        return [
          {
            MaSach: "sample-01",
            TenSach: "Bó hoa đan len", // Sách/Sản phẩm mẫu
            HinhAnh: "/placeholder-sach.jpg",
            DonGia: 229000,
            SoLuongMuon: 1,
            SoLuongTonKho: 5,
          },
        ];
      }
      return [];
    },
    saveCart() {
      localStorage.setItem("cart", JSON.stringify(this.cartItems));
    },
    updateQuantity(MaSach, newQuantity) {
      const index = this.cartItems.findIndex((item) => item.MaSach === MaSach);
      if (index !== -1) {
        if (newQuantity < 1) {
          this.removeItem(MaSach);
          return;
        }
        // Kiểm tra số lượng tồn kho (giả định)
        if (newQuantity > this.cartItems[index].SoLuongTonKho) {
          alert(
            `Xin lỗi, bạn chỉ có thể mượn tối đa ${this.cartItems[index].SoLuongTonKho} cuốn sách này.`
          );
          return;
        }

        this.cartItems[index].SoLuongMuon = newQuantity;
        this.saveCart();
      }
    },
    removeItem(MaSach) {
      this.cartItems = this.cartItems.filter((item) => item.MaSach !== MaSach);
      this.saveCart();
    },
    removeAllItems() {
      if (confirm("Bạn có chắc chắn muốn xóa tất cả sách khỏi giỏ hàng?")) {
        this.cartItems = [];
        this.saveCart();
      }
    },
    showBorrowForm() {
      if (this.cartItems.length === 0) {
        this.errorMessage =
          "Giỏ hàng trống. Vui lòng thêm sách trước khi mượn.";
        return;
      }

      // Reset form
      const today = new Date().toISOString().split("T")[0];
      this.borrowForm.borrowDate = today;
      this.borrowForm.returnDate = "";
      this.errorMessage = null;

      // Show modal
      this.$nextTick(() => {
        try {
          const modal = this.getBootstrapModal("borrowFormModal");
          if (!modal) {
            this.errorMessage =
              "Lỗi: Không thể khởi tạo form. Vui lòng reload trang.";
            console.error("Failed to create modal");
            return;
          }
          modal.show();
          console.log("Modal opened successfully");
        } catch (err) {
          console.error("Lỗi khi mở modal:", err);
          this.errorMessage = "Lỗi: Không thể mở biểu mẫu. " + err.message;
        }
      });
    },
    validateBorrowForm() {
      if (!this.borrowForm.borrowDate) {
        this.errorMessage = "Vui lòng chọn ngày mượn.";
        return false;
      }
      if (!this.borrowForm.returnDate) {
        this.errorMessage = "Vui lòng chọn ngày trả dự kiến.";
        return false;
      }

      const borrowDate = new Date(this.borrowForm.borrowDate);
      const returnDate = new Date(this.borrowForm.returnDate);

      if (returnDate <= borrowDate) {
        this.errorMessage = "Ngày trả phải sau ngày mượn.";
        return false;
      }

      const diffDays = Math.ceil(
        (returnDate - borrowDate) / (1000 * 60 * 60 * 24)
      );
      if (diffDays > 30) {
        this.errorMessage = "Hạn trả không được vượt quá 30 ngày.";
        return false;
      }

      return true;
    },
    async submitBorrowForm() {
      this.errorMessage = null;

      if (!this.validateBorrowForm()) {
        return;
      }

      // Kiểm tra user đã đăng nhập
      const rawUser = localStorage.getItem("user");
      if (!rawUser) {
        alert("Vui lòng đăng nhập trước khi mượn sách.");
        this.$router.push({ name: "user-login" });
        return;
      }

      try {
        this.isSubmitting = true;
        const user = JSON.parse(rawUser);

        // Lấy ID user (hỗ trợ cả _id, id, maDocGia, maNhanVien)
        const userId = user._id || user.id || user.maDocGia || user.maNhanVien;
        const userName = user.hoTen || user.HoTen || user.name || "Unknown";
        const userPhone = user.dienThoai || user.DienThoai || user.phone || "";

        if (!userId) {
          this.errorMessage =
            "Thông tin người dùng không hợp lệ. Vui lòng đăng nhập lại.";
          console.error("User data invalid:", user);
          return;
        }

        console.log("User info:", { userId, userName, userPhone });

        // Gửi request mượn từng cuốn sách
        const requests = this.cartItems.map((item) => {
          const payload = {
            userId: userId,
            HoTenDG: userName,
            DienThoai: userPhone,
            MaSach: item.MaSach,
            TenSach: item.TenSach,
            NgayMuon: this.borrowForm.borrowDate,
            HanTra: this.borrowForm.returnDate,
            SoLuongMuon: item.SoLuongMuon,
            TrangThai: "Chờ duyệt",
          };

          console.log("Sending borrow request:", payload);

          return axios.post(
            "http://localhost:3000/api/admin/muontrasach",
            payload
          );
        });

        const responses = await Promise.all(requests);
        console.log("Responses:", responses);

        // Thành công
        alert(
          "Yêu cầu mượn sách đã được gửi thành công. Vui lòng chờ quản trị viên duyệt."
        );

        // Xóa giỏ hàng
        this.cartItems = [];
        this.saveCart();

        // Đóng modal
        this.$nextTick(() => {
          try {
            const modalElement = document.getElementById("borrowFormModal");
            if (modalElement && window.bootstrap) {
              const modal = window.bootstrap.Modal.getInstance(modalElement);
              if (modal) {
                modal.hide();
              }
            }
          } catch (err) {
            console.warn("Lỗi khi đóng modal:", err);
          }
        });

        // Navigate to home sau 1 giây
        setTimeout(() => {
          this.$router.push({ name: "home" });
        }, 1000);
      } catch (err) {
        console.error("Lỗi khi gửi yêu cầu mượn sách:", err);

        // Xử lý lỗi từ server
        if (err.response) {
          this.errorMessage =
            err.response.data?.message || `Lỗi server: ${err.response.status}`;
        } else if (err.request) {
          this.errorMessage =
            "Không thể kết nối tới server. Vui lòng kiểm tra kết nối mạng.";
        } else {
          this.errorMessage = `Lỗi: ${err.message}`;
        }
      } finally {
        this.isSubmitting = false;
      }
    },
  },
  mounted() {
    this.loadCart();

    // Debug: Kiểm tra Bootstrap và DOM
    console.log("CartPage mounted");
    console.log("Bootstrap available:", !!window.bootstrap);
    console.log(
      "Modal element exists:",
      !!document.getElementById("borrowFormModal")
    );

    // Kiểm tra dữ liệu user
    const user = localStorage.getItem("user");
    console.log("User in localStorage:", user ? JSON.parse(user) : "null");

    // Đảm bảo Bootstrap được load
    if (!window.bootstrap) {
      console.warn("Bootstrap is not available yet, checking again in 500ms");
      setTimeout(() => {
        console.log("Bootstrap available after delay:", !!window.bootstrap);
      }, 500);
    }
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

/* Biểu tượng Giỏ hàng */
.cart-icon {
  position: relative;
  font-size: 1.5rem;
}
.cart-count {
  position: absolute;
  top: -5px;
  right: -10px;
  font-size: 0.6rem;
  padding: 3px 6px;
}

/* Style cho Trang Giỏ hàng */
.cart-box {
  background-color: white;
  border-radius: 8px;
}
.cart-header {
  font-weight: bold;
  color: #3b9b9b;
  border-bottom: 2px solid #3b9b9b;
  display: inline-block;
  padding-bottom: 5px;
}

/* Bảng Giỏ hàng */
.cart-table thead th {
  font-weight: bold;
  color: #3b9b9b;
}
.cart-img {
  height: 80px;
  width: 80px;
  object-fit: cover;
  border-radius: 5px;
}
.price-cell {
  font-weight: bold;
  color: #dc3545;
}
.book-name-link {
  font-weight: 500;
  color: #333;
  text-decoration: none;
}
.quantity-control {
  max-width: 100px;
}
.delete-btn {
  background-color: #dc3545;
  border-color: #dc3545;
}
.delete-btn:hover {
  background-color: #c82333;
}

/* Footer Giỏ hàng */
.remove-all-btn {
  background-color: #dc3545; /* Màu đỏ cho nút Xóa tất cả (theo mẫu) */
  border-color: #dc3545;
}
.total-text {
  font-weight: bold;
  color: #3b9b9b;
}
.total-value {
  color: #dc3545;
  font-size: 1.4rem;
}
.order-btn {
  background-color: #ffc107; /* Màu vàng cam cho nút Đặt hàng (theo mẫu) */
  border-color: #ffc107;
  color: white;
  font-weight: bold;
  padding: 10px 30px;
}
.order-btn:hover {
  background-color: #e0a800;
  border-color: #e0a800;
}

/* Thông báo lỗi */
.error-alert {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  font-weight: 500;
}

/* Modal Form */
.modal-header {
  background-color: #3b9b9b;
  border-bottom: 2px solid #3b9b9b;
}

.modal-title {
  font-weight: bold;
  color: white;
}

.form-label {
  font-weight: 500;
  color: #333;
}

.form-label .text-danger {
  color: #dc3545;
}

.form-control {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px 12px;
}

.form-control:focus {
  border-color: #3b9b9b;
  box-shadow: 0 0 0 0.2rem rgba(59, 155, 155, 0.25);
}

.alert-info {
  background-color: #d1ecf1;
  border: 1px solid #bee5eb;
  color: #0c5460;
}
</style>
