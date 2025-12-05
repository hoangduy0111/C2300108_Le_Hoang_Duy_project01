<template>
  <div class="admin-borrow-page">
    <nav
      class="navbar navbar-expand-lg navbar-light"
      style="background-color: #fdf6f7"
    >
      <div class="container-fluid">
        <a class="navbar-brand" href="#">QUẢN LÝ MƯỢN/TRẢ SÁCH</a>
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
            <li class="nav-item">
              <span class="nav-link active">Quản lý mượn/trả</span>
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

    <div class="container-fluid mt-4">
      <!-- Pending approvals -->
      <div class="card p-4 mb-4 shadow-sm border-warning">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 style="color: #ff9800; font-weight: bold">
            <i class="bi bi-hourglass-split me-2"></i>DUYỆT YÊU CẦU MƯỢN SÁCH
          </h4>
          <span class="badge bg-warning text-dark fs-6"
            >{{ pendingRequests.length }} yêu cầu</span
          >
        </div>

        <div v-if="pendingRequests.length === 0" class="alert alert-info">
          <i class="bi bi-info-circle"></i> Không có yêu cầu mượn sách chờ
          duyệt.
        </div>

        <div v-else class="table-responsive">
          <table class="table table-striped table-hover">
            <thead class="table-light">
              <tr>
                <th>STT</th>
                <th>Tên Độc Giả</th>
                <th>Tên Sách</th>
                <th>Ngày Mượn</th>
                <th>Hạn Trả Dự Kiến</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(request, idx) in pendingRequests" :key="request._id">
                <td>{{ idx + 1 }}</td>
                <td>
                  <strong>{{ request.HoTenDG }}</strong>
                </td>
                <td>{{ request.TenSach }}</td>
                <td>{{ formatDate(request.NgayMuon) }}</td>
                <td>{{ formatDate(request.HanTra) }}</td>
                <td>
                  <span class="badge bg-warning text-dark">Chờ duyệt</span>
                </td>
                <td>
                  <button
                    class="btn btn-sm btn-success me-2"
                    @click="approveBorrow(request._id)"
                    title="Duyệt mượn"
                  >
                    <i class="bi bi-check-lg"></i> Duyệt
                  </button>
                  <button
                    class="btn btn-sm btn-danger"
                    @click="rejectBorrow(request._id)"
                    title="Từ chối mượn"
                  >
                    <i class="bi bi-x-lg"></i> Từ chối
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Main list -->
      <div class="card p-4 shadow-sm">
        <h4 style="color: #4caf50; font-weight: bold" class="mb-4">
          DANH SÁCH MƯỢN/TRẢ SÁCH
        </h4>

        <div class="row mb-4">
          <div class="col-md-6">
            <div class="input-group">
              <input
                type="text"
                class="form-control"
                placeholder="Tìm kiếm theo tên độc giả hoặc tên sách..."
                v-model="searchTerm"
              />
              <button
                class="btn btn-outline-secondary"
                type="button"
                @click="performSearch"
              >
                <i class="bi bi-search"></i> Tìm kiếm
              </button>
            </div>
          </div>
          <div class="col-md-6">
            <div class="btn-group w-100" role="group">
              <button
                type="button"
                class="btn"
                :class="
                  selectedStatus === 'all'
                    ? 'btn-primary'
                    : 'btn-outline-primary'
                "
                @click="filterByStatus('all')"
              >
                <i class="bi bi-list"></i> Tất cả
              </button>
              <button
                type="button"
                class="btn"
                :class="
                  selectedStatus === 'Đang mượn'
                    ? 'btn-warning'
                    : 'btn-outline-warning'
                "
                @click="filterByStatus('Đang mượn')"
              >
                <i class="bi bi-book"></i> Đang mượn
              </button>
              <button
                type="button"
                class="btn"
                :class="
                  selectedStatus === 'Quá hạn'
                    ? 'btn-danger'
                    : 'btn-outline-danger'
                "
                @click="filterByStatus('Quá hạn')"
              >
                <i class="bi bi-exclamation-circle"></i> Quá hạn
              </button>
              <button
                type="button"
                class="btn"
                :class="
                  selectedStatus === 'Đã trả'
                    ? 'btn-success'
                    : 'btn-outline-success'
                "
                @click="filterByStatus('Đã trả')"
              >
                <i class="bi bi-check-circle"></i> Đã trả
              </button>
            </div>
          </div>
        </div>

        <div v-if="filteredBorrows.length === 0" class="alert alert-info">
          <i class="bi bi-info-circle"></i> Không tìm thấy bản ghi mượn/trả sách
          phù hợp.
        </div>

        <div v-else class="table-responsive">
          <table class="table table-striped table-hover">
            <thead class="table-light">
              <tr>
                <th>STT</th>
                <th>Tên Độc Giả</th>
                <th>Tên Sách</th>
                <th>Ngày Mượn</th>
                <th>Hạn Trả</th>
                <th>Ngày Trả</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(borrow, idx) in filteredBorrows" :key="borrow._id">
                <td>{{ idx + 1 }}</td>
                <td>
                  <strong>{{ borrow.HoTenDG }}</strong>
                </td>
                <td>{{ borrow.TenSach }}</td>
                <td>{{ formatDate(borrow.NgayMuon) }}</td>
                <td>{{ formatDate(borrow.HanTra) }}</td>
                <td>{{ borrow.NgayTra ? formatDate(borrow.NgayTra) : "-" }}</td>
                <td>
                  <span
                    :class="getStatusBadgeClass(borrow.TrangThai)"
                    class="badge"
                    >{{ borrow.TrangThai }}</span
                  >
                </td>
                <td>
                  <button
                    v-if="
                      borrow.TrangThai === 'Đang mượn' ||
                      borrow.TrangThai === 'Quá hạn'
                    "
                    class="btn btn-sm btn-success"
                    @click="markAsReturned(borrow._id)"
                    title="Đánh dấu đã trả"
                  >
                    <i class="bi bi-check-lg"></i> Trả
                  </button>
                  <button
                    class="btn btn-sm btn-info"
                    @click="viewDetails(borrow)"
                    title="Xem chi tiết"
                  >
                    <i class="bi bi-eye"></i> Chi tiết
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Details Modal -->
      <div
        class="modal fade"
        id="borrowDetailsModal"
        tabindex="-1"
        aria-labelledby="borrowDetailsModalLabel"
        aria-hidden="true"
      >
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header" style="background-color: #fdf6f7">
              <h5 class="modal-title" id="borrowDetailsModalLabel">
                CHI TIẾT MƯỢN SÁCH
              </h5>
              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div class="modal-body" v-if="selectedBorrow">
              <div class="row mb-3">
                <div class="col-md-6">
                  <strong>Tên Độc Giả:</strong>
                  <p>{{ selectedBorrow.HoTenDG }}</p>
                </div>
                <div class="col-md-6">
                  <strong>Điện Thoại:</strong>
                  <p>{{ selectedBorrow.DienThoai || "-" }}</p>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-12">
                  <strong>Tên Sách:</strong>
                  <p>{{ selectedBorrow.TenSach }}</p>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-6">
                  <strong>Ngày Mượn:</strong>
                  <p>{{ formatDate(selectedBorrow.NgayMuon) }}</p>
                </div>
                <div class="col-md-6">
                  <strong>Hạn Trả:</strong>
                  <p>{{ formatDate(selectedBorrow.HanTra) }}</p>
                </div>
              </div>
              <div class="row mb-3">
                <div class="col-md-6">
                  <strong>Ngày Trả:</strong>
                  <p>
                    {{
                      selectedBorrow.NgayTra
                        ? formatDate(selectedBorrow.NgayTra)
                        : "-"
                    }}
                  </p>
                </div>
                <div class="col-md-6">
                  <strong>Trạng Thái:</strong>
                  <p>
                    <span
                      :class="getStatusBadgeClass(selectedBorrow.TrangThai)"
                      class="badge"
                      >{{ selectedBorrow.TrangThai }}</span
                    >
                  </p>
                </div>
              </div>
              <div v-if="selectedBorrow.GhiChu" class="row">
                <div class="col-12">
                  <strong>Ghi Chú:</strong>
                  <p>{{ selectedBorrow.GhiChu }}</p>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Đóng
              </button>
              <button
                v-if="
                  selectedBorrow &&
                  (selectedBorrow.TrangThai === 'Đang mượn' ||
                    selectedBorrow.TrangThai === 'Quá hạn')
                "
                type="button"
                class="btn btn-success"
                @click="markAsReturnedAndClose"
              >
                Đánh dấu đã trả
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <footer class="borrow-footer py-4 mt-5">
        <div class="container">
          <div class="row">
            <div class="col-md-4 mb-3">
              <h6 class="footer-header">Quản Lý Thư Viện</h6>
              <ul class="list-unstyled footer-links">
                <li>
                  <router-link to="/admin/dashboard">Trang chủ</router-link>
                </li>
                <li>
                  <router-link to="/admin/users"
                    >Quản lý người dùng</router-link
                  >
                </li>
                <li>
                  <router-link to="/admin/content-management"
                    >Quản lý nội dung</router-link
                  >
                </li>
              </ul>
            </div>
            <div class="col-md-4 mb-3">
              <h6 class="footer-header">CHỨC NĂNG QUẢN LÝ</h6>
              <ul class="list-unstyled footer-links">
                <li><a href="#">Quản lý mượn/trả</a></li>
                <li><a href="#">Báo cáo thống kê</a></li>
                <li><a href="#">Quản lý phạt</a></li>
              </ul>
            </div>
            <div class="col-md-4 mb-3">
              <h6 class="footer-header">Thông Tin Liên Hệ</h6>
              <ul class="list-unstyled contact-details">
                <li><i class="bi bi-geo-alt-fill me-2"></i> Đại học Cần Thơ</li>
                <li>
                  <i class="bi bi-envelope-fill me-2"></i> thuvien@ctu.edu.vn
                </li>
                <li>
                  <i class="bi bi-telephone-fill me-2"></i> +84 292 3 830 530
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "AdminBorrowManagement",
  data() {
    return {
      borrows: [],
      filteredBorrows: [],
      pendingRequests: [],
      searchTerm: "",
      selectedStatus: "all",
      selectedBorrow: null,
      errorMessage: "",
      successMessage: "",
      loading: false,
    };
  },
  methods: {
    async fetchBorrows() {
      this.loading = true;
      try {
        const response = await axios.get(
          "http://localhost:3000/api/admin/muontrasach"
        );
        this.borrows = (response && response.data) || [];
        // Normalize dates if needed
        this.borrows = this.borrows.map((b) => ({ ...b }));
        this.applyFilters();
      } catch (error) {
        console.error("Lỗi tải danh sách mượn/trả:", error);
        this.errorMessage = "Không thể tải danh sách mượn/trả sách.";
      } finally {
        this.loading = false;
      }
    },
    async fetchPendingRequests() {
      try {
        const response = await axios.get(
          "http://localhost:3000/api/admin/muontrasach/pending"
        );
        this.pendingRequests = (response && response.data) || [];
      } catch (error) {
        console.error("Lỗi tải yêu cầu mượn chờ duyệt:", error);
        this.pendingRequests = [];
      }
    },
    filterByStatus(status) {
      this.selectedStatus = status;
      this.applyFilters();
    },
    performSearch() {
      this.applyFilters();
    },
    applyFilters() {
      let filtered = this.borrows.slice();

      // Compute derived status: mark overdue if HanTra < now and TrangThai === 'Đang mượn'
      const now = new Date();
      filtered = filtered.map((b) => {
        const copy = { ...b };
        try {
          if (copy.TrangThai === "Đang mượn" && copy.HanTra) {
            const han = new Date(copy.HanTra);
            if (!isNaN(han) && han < now) copy.TrangThai = "Quá hạn";
          }
        } catch (e) {
          // ignore
        }
        return copy;
      });

      if (this.selectedStatus !== "all") {
        filtered = filtered.filter((b) => b.TrangThai === this.selectedStatus);
      }

      if (this.searchTerm && this.searchTerm.trim()) {
        const term = this.searchTerm.toLowerCase();
        filtered = filtered.filter(
          (b) =>
            (b.HoTenDG && b.HoTenDG.toLowerCase().includes(term)) ||
            (b.TenSach && b.TenSach.toLowerCase().includes(term))
        );
      }

      this.filteredBorrows = filtered;
    },
    formatDate(date) {
      if (!date) return "-";
      const d = new Date(date);
      if (isNaN(d)) return "-";
      return d.toLocaleDateString("vi-VN");
    },
    getStatusBadgeClass(status) {
      switch (status) {
        case "Đang mượn":
          return "bg-warning text-dark";
        case "Quá hạn":
          return "bg-danger";
        case "Đã trả":
          return "bg-success";
        case "Chờ duyệt":
          return "bg-warning text-dark";
        case "Từ chối":
          return "bg-secondary text-white";
        default:
          return "bg-secondary";
      }
    },
    async markAsReturned(borrowId) {
      if (!borrowId) return;
      if (!confirm("Bạn có chắc chắn muốn đánh dấu đã trả sách này?")) return;
      try {
        await axios.put(
          `http://localhost:3000/api/admin/muontrasach/${borrowId}/return`
        );
        this.successMessage = "Cập nhật trạng thái trả sách thành công!";
        await this.fetchBorrows();
        await this.fetchPendingRequests();
        setTimeout(() => (this.successMessage = ""), 3000);
      } catch (error) {
        console.error("Lỗi cập nhật trả sách:", error);
        this.errorMessage = "Không thể cập nhật trạng thái. Vui lòng thử lại.";
        setTimeout(() => (this.errorMessage = ""), 4000);
      }
    },
    async markAsReturnedAndClose() {
      if (!this.selectedBorrow) return;
      await this.markAsReturned(this.selectedBorrow._id);
      this.hideModal("borrowDetailsModal");
      this.selectedBorrow = null;
    },
    showModal(id) {
      const el = document.getElementById(id);
      if (!el) return null;
      if (window.bootstrap && window.bootstrap.Modal) {
        return window.bootstrap.Modal.getOrCreateInstance(el);
      }
      // fallback: try older global
      if (window.Modal) {
        try {
          return new window.Modal(el);
        } catch (e) {
          return null;
        }
      }
      return null;
    },
    hideModal(id) {
      const inst = this.showModal(id);
      if (inst && typeof inst.hide === "function") inst.hide();
    },
    viewDetails(borrow) {
      this.selectedBorrow = borrow;
      const inst = this.showModal("borrowDetailsModal");
      if (inst && typeof inst.show === "function") inst.show();
    },
    async approveBorrow(requestId) {
      if (!requestId) return;
      if (!confirm("Bạn có chắc chắn muốn duyệt yêu cầu mượn này?")) return;
      try {
        await axios.put(
          `http://localhost:3000/api/admin/muontrasach/${requestId}/approve`
        );
        this.successMessage = "Duyệt yêu cầu mượn thành công!";
        await this.fetchPendingRequests();
        await this.fetchBorrows();
        setTimeout(() => (this.successMessage = ""), 3000);
      } catch (error) {
        console.error("Lỗi duyệt yêu cầu:", error);
        this.errorMessage = "Không thể duyệt yêu cầu. Vui lòng thử lại.";
        setTimeout(() => (this.errorMessage = ""), 4000);
      }
    },
    async rejectBorrow(requestId) {
      if (!requestId) return;
      if (!confirm("Bạn có chắc chắn muốn từ chối yêu cầu mượn này?")) return;
      try {
        await axios.put(
          `http://localhost:3000/api/admin/muontrasach/${requestId}/reject`
        );
        this.successMessage = "Từ chối yêu cầu mượn thành công!";
        await this.fetchPendingRequests();
        setTimeout(() => (this.successMessage = ""), 3000);
      } catch (error) {
        console.error("Lỗi từ chối yêu cầu:", error);
        this.errorMessage = "Không thể từ chối yêu cầu. Vui lòng thử lại.";
        setTimeout(() => (this.errorMessage = ""), 4000);
      }
    },
    logout() {
      // Clear auth and redirect to admin login
      try {
        localStorage.removeItem("adminToken");
      } catch (e) {}
      this.$router.push({ name: "admin-login" });
    },
  },
  async mounted() {
    await this.fetchBorrows();
    await this.fetchPendingRequests();
  },
};
</script>

<style scoped>
.admin-borrow-page {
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

.nav-link {
  color: #a78086 !important;
}

.nav-link.active {
  color: #5bc0de !important;
  font-weight: bold;
}

.badge {
  font-size: 0.85rem;
  padding: 0.4rem 0.6rem;
}

.table-light {
  background-color: #f8f9fa;
}

.btn-group .btn {
  font-weight: 500;
}

.btn-group .btn:hover {
  opacity: 0.8;
}

.card {
  border: 1px solid #ddd;
  border-radius: 8px;
}

/* Footer */
.borrow-footer {
  background-color: #3b9b9b;
  color: white;
  margin-top: auto;
}

.footer-header {
  font-weight: bold;
  margin-bottom: 15px;
  color: #ffc107;
}

.footer-links li a,
.contact-details li {
  color: #e0f7fa;
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.footer-links li a:hover {
  color: white;
}

.contact-details i {
  color: #ffc107;
}

.admin-borrow-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.container-fluid {
  flex: 1;
}
</style>
