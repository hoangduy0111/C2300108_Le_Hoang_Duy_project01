<template>
  <div class="user-borrow-history-page">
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
            <li class="nav-item">
              <router-link to="/contact" class="nav-link">LIÊN HỆ</router-link>
            </li>
          </ul>
        </nav>
        <div class="d-flex align-items-center">
          <router-link to="/cart" class="text-white ms-3 cart-icon">
            <i class="bi bi-bag-fill"></i>
          </router-link>
        </div>
      </div>
    </header>

    <div class="container py-5">
      <div class="row">
        <div class="col-md-12">
          <div class="card shadow-sm">
            <div class="card-header bg-primary text-white">
              <h3 class="mb-0">
                <i class="bi bi-book-half me-2"></i>Lịch sử mượn/trả của tôi
              </h3>
            </div>
            <div class="card-body">
              <div v-if="error" class="alert alert-danger" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                {{ error }}
              </div>

              <div v-if="loading" class="alert alert-info" role="alert">
                <div
                  class="spinner-border spinner-border-sm me-2"
                  role="status"
                >
                  <span class="visually-hidden">Đang tải...</span>
                </div>
                Đang tải lịch sử mượn...
              </div>

              <div v-else>
                <div
                  class="d-flex justify-content-between align-items-center mb-3"
                >
                  <div>
                    <strong>Tổng số bản ghi:</strong>
                    <span class="badge bg-secondary">{{ records.length }}</span>
                  </div>
                  <button
                    class="btn btn-sm btn-primary"
                    @click="fetchHistory"
                    :disabled="loading"
                  >
                    <i class="bi bi-arrow-clockwise me-1"></i>Làm mới
                  </button>
                </div>

                <div v-if="records.length === 0" class="alert alert-secondary">
                  <i class="bi bi-info-circle me-2"></i>Chưa có lịch sử
                  mượn/trả.
                </div>

                <div v-else class="table-responsive">
                  <table class="table table-striped table-hover">
                    <thead class="table-light">
                      <tr>
                        <th>#</th>
                        <th>Tên sách</th>
                        <th>Ngày mượn</th>
                        <th>Hạn trả</th>
                        <th>Ngày trả</th>
                        <th>Trạng thái</th>
                        <th>Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(r, idx) in records" :key="r._id">
                        <td>{{ idx + 1 }}</td>
                        <td>{{ r.TenSach || "-" }}</td>
                        <td>{{ formatDate(r.NgayMuon) }}</td>
                        <td>{{ formatDate(r.HanTra) }}</td>
                        <td>{{ r.NgayTra ? formatDate(r.NgayTra) : "-" }}</td>
                        <td>
                          <span
                            :class="statusClass(r.TrangThai)"
                            class="badge"
                            >{{ r.TrangThai }}</span
                          >
                        </td>
                        <td>{{ r.GhiChu || "-" }}</td>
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

    <footer class="main-footer py-4 mt-5">
      <div class="container text-center">
        <p class="text-muted mb-0">
          &copy; 2025 Hệ thống Quản Lý Thư Viện. Tất cả quyền được bảo lưu.
        </p>
      </div>
    </footer>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "UserBorrowHistory",
  data() {
    return {
      records: [],
      loading: false,
      error: null,
    };
  },
  methods: {
    async fetchHistory() {
      this.loading = true;
      this.error = null;
      try {
        const user = JSON.parse(localStorage.getItem("user")) || {};
        const docGiaId = user.maDocGia || user._id || user.id || null;

        console.log("User from localStorage:", user);
        console.log("DocGia ID:", docGiaId);

        if (!docGiaId) {
          this.error = "Vui lòng đăng nhập để xem lịch sử mượn.";
          alert("Vui lòng đăng nhập để xem lịch sử mượn.");
          this.$router.push({ name: "user-login" });
          return;
        }

        const resp = await axios.get(
          `http://localhost:3000/api/user/${docGiaId}/borrowhistory`
        );

        console.log("Borrow history response:", resp.data);

        this.records = resp.data || [];

        if (this.records.length === 0) {
          console.warn("No borrow records found for user:", docGiaId);
        }
      } catch (e) {
        console.error("Lỗi tải lịch sử mượn:", e);
        this.error =
          e.response?.data?.message ||
          "Không thể tải lịch sử. Vui lòng thử lại.";
      } finally {
        this.loading = false;
      }
    },
    formatDate(d) {
      if (!d) return "-";
      const dt = new Date(d);
      if (isNaN(dt)) return "-";
      return dt.toLocaleDateString("vi-VN");
    },
    statusClass(status) {
      switch (status) {
        case "Đang mượn":
          return "bg-warning text-dark";
        case "Quá hạn":
          return "bg-danger text-white";
        case "Đã trả":
          return "bg-success text-white";
        case "Chờ duyệt":
          return "bg-warning text-dark";
        case "Từ chối":
          return "bg-secondary text-white";
        default:
          return "bg-secondary text-white";
      }
    },
  },
  mounted() {
    this.fetchHistory();
  },
};
</script>

<style scoped>
.user-borrow-history-page {
  min-height: 100vh;
  background-color: #f8f9fa;
  display: flex;
  flex-direction: column;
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
  text-decoration: none;
}

.main-nav .nav-link {
  color: white;
  font-weight: 500;
}

.main-nav .nav-link:hover {
  color: #ffc107;
}

.cart-icon {
  position: relative;
  font-size: 1.5rem;
  transition: color 0.3s;
}

.cart-icon:hover {
  color: #ffc107;
}

.card {
  border: none;
  border-radius: 8px;
}

.card-header {
  border-radius: 8px 8px 0 0;
  background: linear-gradient(135deg, #3b9b9b 0%, #2d7a7a 100%);
  border: none;
}

.table-hover tbody tr:hover {
  background-color: #f5f5f5;
}

.badge {
  font-size: 0.85rem;
  padding: 0.4rem 0.6rem;
}

.main-footer {
  background-color: #f8f9fa;
  border-top: 1px solid #dee2e6;
  margin-top: auto;
}

.spinner-border-sm {
  width: 1rem;
  height: 1rem;
}

@media (max-width: 768px) {
  .logo-text {
    font-size: 1.2rem;
  }

  .table {
    font-size: 0.85rem;
  }

  .badge {
    font-size: 0.75rem;
  }
}
</style>
