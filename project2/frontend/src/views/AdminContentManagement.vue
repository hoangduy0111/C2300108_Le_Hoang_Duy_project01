<template>
  <div class="admin-content-page">
    <nav
      class="navbar navbar-expand-lg navbar-light"
      style="background-color: #fdf6f7"
    >
      <div class="container-fluid">
        <a class="navbar-brand" href="#">QUẢN LÝ NỘI DUNG</a>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link
                to="/admin/dashboard"
                class="nav-link"
                aria-current="page"
                >Trang chủ</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/users" class="nav-link"
                >Quản lý người dùng</router-link
              >
            </li>
            <li class="nav-item">
              <a class="nav-link active">Quản lý nội dung</a>
            </li>
            <li class="nav-item">
              <router-link to="/admin/borrow-management" class="nav-link"
                >Quản lý mượn/trả</router-link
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

    <div class="container-fluid mt-4">
      <!-- Tabs Navigation -->
      <div class="row">
        <div class="col-12">
          <ul class="nav nav-tabs" id="contentTabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button
                class="nav-link active"
                id="books-tab"
                data-bs-toggle="tab"
                data-bs-target="#books-content"
                type="button"
                role="tab"
                aria-controls="books-content"
                aria-selected="true"
              >
                <i class="bi bi-book me-2"></i> Quản lý Sách
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button
                class="nav-link"
                id="publishers-tab"
                data-bs-toggle="tab"
                data-bs-target="#publishers-content"
                type="button"
                role="tab"
                aria-controls="publishers-content"
                aria-selected="false"
              >
                <i class="bi bi-buildings me-2"></i> Quản lý Nhà Xuất Bản
              </button>
            </li>
          </ul>

          <!-- Tab Content -->
          <div class="tab-content" id="contentTabsContent">
            <!-- Books Tab -->
            <div
              class="tab-pane fade show active"
              id="books-content"
              role="tabpanel"
              aria-labelledby="books-tab"
            >
              <div class="mt-4">
                <h4 style="color: #4caf50; font-weight: bold">
                  DANH SÁCH SÁCH
                </h4>

                <div class="mb-3">
                  <router-link
                    :to="{ name: 'admin-product-add' }"
                    class="btn btn-success"
                  >
                    <i class="bi bi-plus-circle me-1"></i> Thêm Sách Mới
                  </router-link>
                </div>

                <div class="input-group mb-3" style="max-width: 400px">
                  <input
                    type="text"
                    class="form-control"
                    placeholder="Tìm kiếm sách..."
                    v-model="searchBook"
                  />
                  <button class="btn btn-outline-secondary" type="button">
                    Tìm kiếm
                  </button>
                </div>

                <div class="table-responsive">
                  <table class="table table-striped table-hover">
                    <thead class="table-light">
                      <tr>
                        <th>STT</th>
                        <th>Tên Sách</th>
                        <th>Tác Giả</th>
                        <th>Giá</th>
                        <th>Năm XB</th>
                        <th>Số Quyển</th>
                        <th>Hình Ảnh</th>
                        <th>Thao Tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(book, idx) in filteredBooks" :key="book._id">
                        <td>{{ idx + 1 }}</td>
                        <td>{{ book.TenSach }}</td>
                        <td>{{ book.TacGia || "-" }}</td>
                        <td>{{ formatCurrency(book.DonGia) }}</td>
                        <td>{{ book.NamXuatBan || "-" }}</td>
                        <td>{{ book.SoQuyen || "-" }}</td>
                        <td>
                          <img
                            v-if="book.HinhAnh"
                            :src="book.HinhAnh"
                            :alt="book.TenSach"
                            style="max-height: 50px; max-width: 50px"
                          />
                          <span v-else class="text-muted">Không có</span>
                        </td>
                        <td>
                          <router-link
                            :to="{
                              name: 'admin-product-edit',
                              params: { id: book._id },
                            }"
                            class="btn btn-sm btn-warning me-2"
                          >
                            <i class="bi bi-pencil"></i> Sửa
                          </router-link>
                          <button
                            class="btn btn-sm btn-danger"
                            @click="deleteBook(book._id)"
                          >
                            <i class="bi bi-trash"></i> Xóa
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div v-if="books.length === 0" class="alert alert-info mt-3">
                  Chưa có sách nào. Hãy thêm sách mới.
                </div>
              </div>
            </div>

            <!-- Publishers Tab -->
            <div
              class="tab-pane fade"
              id="publishers-content"
              role="tabpanel"
              aria-labelledby="publishers-tab"
            >
              <div class="row mt-4">
                <!-- Form Thêm/Sửa NXB -->
                <div class="col-md-5">
                  <div class="card p-4 shadow-sm">
                    <h5 style="color: #4caf50; font-weight: bold">
                      {{
                        editingPublisherId
                          ? "CHỈNH SỬA NHÀ XUẤT BẢN"
                          : "THÊM NHÀ XUẤT BẢN"
                      }}
                    </h5>

                    <div v-if="successMessage" class="alert alert-success mb-3">
                      {{ successMessage }}
                    </div>
                    <div v-if="errorMessage" class="alert alert-danger mb-3">
                      {{ errorMessage }}
                    </div>

                    <form @submit.prevent="submitPublisher">
                      <div class="mb-3">
                        <label for="tenNXB" class="form-label"
                          >Tên Nhà Xuất Bản</label
                        >
                        <input
                          type="text"
                          class="form-control"
                          id="tenNXB"
                          v-model="publisherForm.TenNXB"
                          placeholder="Nhập tên nhà xuất bản"
                          required
                        />
                      </div>

                      <div class="mb-3">
                        <label for="diaChi" class="form-label">Địa Chỉ</label>
                        <input
                          type="text"
                          class="form-control"
                          id="diaChi"
                          v-model="publisherForm.DiaChi"
                          placeholder="Nhập địa chỉ"
                        />
                      </div>

                      <div class="mb-3">
                        <label for="dienThoai" class="form-label"
                          >Điện Thoại</label
                        >
                        <input
                          type="text"
                          class="form-control"
                          id="dienThoai"
                          v-model="publisherForm.DienThoai"
                          placeholder="Nhập số điện thoại"
                        />
                      </div>

                      <div class="mb-3">
                        <label for="email" class="form-label">Email</label>
                        <input
                          type="email"
                          class="form-control"
                          id="email"
                          v-model="publisherForm.Email"
                          placeholder="Nhập email"
                        />
                      </div>

                      <button
                        type="submit"
                        class="btn btn-info w-100"
                        style="background-color: #5bc0de; border-color: #5bc0de"
                      >
                        {{ editingPublisherId ? "Cập Nhật" : "Thêm Mới" }}
                      </button>
                      <button
                        v-if="editingPublisherId"
                        type="button"
                        class="btn btn-secondary w-100 mt-2"
                        @click="resetPublisherForm"
                      >
                        Hủy
                      </button>
                    </form>
                  </div>
                </div>

                <!-- Publishers List -->
                <div class="col-md-7">
                  <div class="card p-4 shadow-sm">
                    <h5 style="color: #4caf50; font-weight: bold">
                      DANH SÁCH NHÀ XUẤT BẢN
                    </h5>

                    <div
                      v-if="publishers.length === 0"
                      class="alert alert-info"
                    >
                      Chưa có nhà xuất bản nào.
                    </div>

                    <div class="table-responsive" v-else>
                      <table class="table table-striped table-hover">
                        <thead class="table-light">
                          <tr>
                            <th>STT</th>
                            <th>Tên Nhà Xuất Bản</th>
                            <th>Địa Chỉ</th>
                            <th>Điện Thoại</th>
                            <th>Thao Tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(pub, idx) in publishers" :key="pub._id">
                            <td>{{ idx + 1 }}</td>
                            <td>{{ pub.TenNXB }}</td>
                            <td>{{ pub.DiaChi || "-" }}</td>
                            <td>{{ pub.DienThoai || "-" }}</td>
                            <td>
                              <button
                                class="btn btn-sm btn-warning me-2"
                                @click="editPublisher(pub)"
                              >
                                <i class="bi bi-pencil"></i> Sửa
                              </button>
                              <button
                                class="btn btn-sm btn-danger"
                                @click="deletePublisher(pub._id)"
                              >
                                <i class="bi bi-trash"></i> Xóa
                              </button>
                            </td>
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
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "AdminContentManagement",
  data() {
    return {
      books: [],
      publishers: [],
      searchBook: "",
      publisherForm: {
        TenNXB: "",
        DiaChi: "",
        DienThoai: "",
        Email: "",
      },
      editingPublisherId: null,
      successMessage: "",
      errorMessage: "",
    };
  },
  computed: {
    filteredBooks() {
      if (!this.searchBook) return this.books;
      const term = this.searchBook.toLowerCase();
      return this.books.filter(
        (book) =>
          (book.TenSach && book.TenSach.toLowerCase().includes(term)) ||
          (book.TacGia && book.TacGia.toLowerCase().includes(term))
      );
    },
  },
  methods: {
    formatCurrency(value) {
      if (!value) return "0 VND";
      return `${Number(value).toLocaleString("vi-VN")} VND`;
    },
    async fetchBooks() {
      try {
        const response = await axios.get("http://localhost:3000/api/sach");
        this.books = response.data || [];
      } catch (error) {
        console.error("Lỗi tải danh sách sách:", error);
        this.errorMessage = "Không thể tải danh sách sách.";
      }
    },
    async fetchPublishers() {
      try {
        const response = await axios.get("http://localhost:3000/api/nxb");
        this.publishers = response.data || [];
      } catch (error) {
        console.error("Lỗi tải danh sách NXB:", error);
        this.errorMessage = "Không thể tải danh sách nhà xuất bản.";
      }
    },
    async deleteBook(id) {
      if (confirm("Bạn có chắc chắn muốn xóa cuốn sách này?")) {
        try {
          await axios.delete(`http://localhost:3000/api/admin/sach/${id}`);
          this.successMessage = "Xóa sách thành công!";
          this.fetchBooks();
          setTimeout(() => (this.successMessage = ""), 3000);
        } catch (error) {
          console.error("Lỗi xóa sách:", error);
          alert("Không thể xóa sách. Vui lòng thử lại.");
        }
      }
    },
    async submitPublisher() {
      if (!this.publisherForm.TenNXB.trim()) {
        this.errorMessage = "Tên nhà xuất bản không được để trống!";
        return;
      }

      try {
        this.errorMessage = "";
        this.successMessage = "";

        if (this.editingPublisherId) {
          // Update
          await axios.put(
            `http://localhost:3000/api/admin/nxb/${this.editingPublisherId}`,
            this.publisherForm
          );
          this.successMessage = "Cập nhật nhà xuất bản thành công!";
        } else {
          // Create
          await axios.post(
            "http://localhost:3000/api/admin/nxb",
            this.publisherForm
          );
          this.successMessage = "Thêm nhà xuất bản thành công!";
        }

        this.resetPublisherForm();
        this.fetchPublishers();
        setTimeout(() => (this.successMessage = ""), 3000);
      } catch (error) {
        this.errorMessage =
          "Lỗi khi lưu: " + (error.response?.data?.message || error.message);
      }
    },
    editPublisher(pub) {
      this.editingPublisherId = pub._id;
      this.publisherForm = {
        TenNXB: pub.TenNXB,
        DiaChi: pub.DiaChi || "",
        DienThoai: pub.DienThoai || "",
        Email: pub.Email || "",
      };
    },
    async deletePublisher(id) {
      if (confirm("Bạn có chắc chắn muốn xóa nhà xuất bản này?")) {
        try {
          await axios.delete(`http://localhost:3000/api/admin/nxb/${id}`);
          this.successMessage = "Xóa nhà xuất bản thành công!";
          this.fetchPublishers();
          setTimeout(() => (this.successMessage = ""), 3000);
        } catch (error) {
          console.error("Lỗi xóa NXB:", error);
          alert("Không thể xóa nhà xuất bản. Vui lòng thử lại.");
        }
      }
    },
    resetPublisherForm() {
      this.publisherForm = {
        TenNXB: "",
        DiaChi: "",
        DienThoai: "",
        Email: "",
      };
      this.editingPublisherId = null;
      this.successMessage = "";
      this.errorMessage = "";
    },
    logout() {
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchBooks();
    this.fetchPublishers();
  },
};
</script>

<style scoped>
.admin-content-page {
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

.nav-tabs .nav-link {
  color: #333;
  border: 1px solid #ddd;
  border-bottom: none;
}

.nav-tabs .nav-link.active {
  background-color: white;
  color: #5bc0de;
  border: 1px solid #ddd;
  border-bottom: 3px solid #5bc0de;
}

.table-light {
  background-color: #f8f9fa;
}

.btn-success {
  background-color: #4caf50;
  border-color: #4caf50;
}

.btn-success:hover {
  background-color: #45a049;
  border-color: #45a049;
}
</style>
