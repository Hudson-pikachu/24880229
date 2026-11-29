# Giải thích code Web1 – clip 10 → 16

## Ý tưởng chung (nói đầu tiên khi trình bày)
- Dữ liệu không viết cứng trong HTML nữa mà nằm trên **Supabase** (database PostgreSQL trên cloud).
- Mỗi trang làm 3 việc giống nhau:
  1. **Gọi Supabase** lấy dữ liệu (các hàm trong `js/api/database.js`).
  2. **Template Handlebars** (`<script type="text/x-handlebars-template">`) là "khuôn" HTML có chỗ trống `{{title}}`, `{{summary}}`…
  3. **`renderView(templateId, viewId, data)`** (trong `js/24880229.js`) đổ dữ liệu vào khuôn rồi chèn vào thẻ có `id` tương ứng.
- Thứ tự nhúng script: Flowbite → Handlebars → (helper) → template → Supabase CDN → `24880229.js` → `database.js` → (`toast.js`) → script của trang.
  Lý do: file sau dùng thứ mà file trước tạo ra (ví dụ `database.js` dùng biến `client` tạo trong `24880229.js`).
- `(async function () { ... })();` là hàm tự chạy ngay khi trang tải. Có `async` để dùng được `await`, tức là chờ Supabase trả dữ liệu.

## Các file JS
| File | Chứa gì |
|---|---|
| `js/24880229.js` | URL + key Supabase, tạo `client`, hàm `renderView` |
| `js/api/database.js` | tất cả hàm đọc/ghi Supabase (mỗi hàm ghi chú thuộc clip nào) |
| `js/toast.js` | `showToast` / `hideToast`: thông báo nhỏ hiện 3 giây |
| `js/helpers/handlebars-formatDate-helper.js` | helper `{{formatDate created_at}}` đổi ngày thành "Sun, Feb 1, 2026" |
| `js/handlebars-pagination-helper.js` | helper `{{#pagination}}` của thầy cung cấp, tạo các nút số trang |

---

## Clip 10 – Newsletter + Toast + trang Details (`index.html`, `details.html`)
**Newsletter**
- Form đổi thành `<form onsubmit="signup(event)">`, nút đổi `type="submit"` để trình duyệt kiểm tra email hợp lệ trước khi gửi.
- `signup(e)`:
  - `e.preventDefault()` chặn form tải lại trang.
  - Gọi `subscribe(email)` → `insert` vào bảng **subscriptions**.
  - Thành công thì `showToast("success", …)` và `form.reset()` xoá ô nhập.
  - Lỗi (ví dụ email đã đăng ký, vì `email` là khoá chính) thì `showToast("warning", error.message)`.
- `try / catch`: `subscribe` dùng `throw error` khi Supabase báo lỗi, để `catch` bắt và hiện thông báo.

**Toast**
- Hai khối HTML `#toast-success` và `#toast-warning` (mẫu của Flowbite), mặc định có class `hidden`.
- `showToast` bỏ class `hidden` để hiện ra, rồi `setTimeout` 3 giây gọi `hideToast` thêm `hidden` lại. Có `clearTimeout` để khi bấm liên tục thì đếm lại từ đầu.
- Tách riêng ra `toast.js` để trang Contact dùng lại được.

**Trang Details**
- Mọi link "Read more" đổi thành `details.html?id={{id}}`.
- `new URLSearchParams(window.location.search).get("id")` đọc id trên thanh địa chỉ.
- `fetchDataById(id)`: `.eq("id", id).single()` lấy đúng 1 dòng.
- Template dùng `{{#with data}}` vì chỉ có 1 bài, không phải mảng. `{{#if imagepath}}` chỉ hiện ảnh khi bài có ảnh. `{{{description}}}` có 3 dấu ngoặc để in nội dung HTML (thẻ `<p>`, `<h3>`…) thay vì in ra dạng chữ.

## Clip 11 – Trang About (`about.html`)
- 4 vùng có `id`: `aboutus`, `visions`, `team`, `testimonials`, mỗi vùng một template.
- `Promise.all([...])` chạy 2 truy vấn **song song**, nhanh hơn chờ từng cái:
  - `fetchDataByTypes(["aboutus","visions","team"])` lấy 3 loại trong 1 lần gọi, sau đó `filter` theo `type` để tách ra.
  - `fetchTestimonials()` lấy testimonials, `users!testimonials_author_id_fkey(*)` nối sang bảng users (qua khoá ngoại) để có tên + email người viết.
- `{{{summary}}}` ở About us vì đoạn tóm tắt có thẻ HTML.

## Clip 12 – Trang Gallery (`gallery.html`)
- `fetchCategoriesByType("gallery")` lấy các tab, `.order("order")` sắp theo cột `order`.
- `fetchGallery()` lấy tất cả hình gallery.
- Lọc theo tab: link tab là `gallery.html?category={{id}}`.
  - `getSelectedCategoryFromURL()` đọc `?category=`.
  - `selectGalleryByCategory()` lọc hình có `category_id` trùng. Không chọn hoặc id sai thì hiện tất cả ("All").
  - `highlightCategoryTab()` bỏ class `active` ở tab cũ, gắn vào tab đang chọn (CSS `.active` tô màu cyan).
- Mỗi tab có `id="category{{id}}"` để tìm đúng tab mà tô màu.

## Clip 13–14 – Trang Blogs + phân trang (`blogs.html`)
- `fetchBlogsByCategoryId(category, page)`:
  - `select` nối 3 bảng: **users** (tên tác giả), **categories** (tên category, `!inner` để lọc `type = blogs`), **comments** (để đếm số comment).
  - `{ count: "exact" }` để Supabase trả về **tổng số bài**, dùng để tính số trang.
  - `.range(from, to)` chỉ lấy các bài của trang hiện tại (mỗi trang 2 bài): trang 1 lấy dòng 0–1, trang 2 lấy dòng 2–3…
  - Trả về `{ data, pagination }`, trong đó `pagination` gồm `currentPage`, `pageCount = ceil(tổng / 2)`, `prevPage`, `nextPage`, `category`.
- Template:
  - `{{#each data.data}}` lặp các bài. `{{comments.length}}` là số comment. `{{#if author}}…{{else}}Anonymous{{/if}}` khi bài không có tác giả.
  - `{{#with data.pagination}}` + `{{#pagination currentPage pageCount size}}` (helper của thầy) tạo nút trang. `../category` giữ category khi chuyển trang. `{{#unless startFromFirstPage}}` ẩn nút "<" ở trang đầu.
- Sidebar Categories: link `blogs.html?category={{id}}`, tô màu bằng `highlightCategoryTab` như Gallery.

## Clip 15 – Chi tiết blog + comment (`blog-details.html`)
- `formatDate` helper: `Handlebars.registerHelper` tạo cú pháp mới `{{formatDate created_at}}`, bên trong dùng `toLocaleDateString('en-US', …)` để hiện ngày dễ đọc.
- `fetchBlogById(id)`: lấy bài + tác giả + category + **danh sách comment** (mỗi comment kèm tên người viết). `.order(..., { referencedTable: "comments" })` sắp comment mới nhất lên trên.
- Template `{{#with data}}`: nội dung bài `{{{description}}}`, `{{#each comments}}` lặp comment.
- Sidebar tô màu category của bài đang xem: `highlightCategoryTab(blog.category_id)`.
- Link "Comments (n)" ở trang Blogs trỏ tới `#comments` để cuộn thẳng xuống phần comment.

## Clip 16 – Trang Contact (`contact.html`)
- Form `onsubmit="send(event)"`, các ô đều `required`, ô email `type="email"`.
- `send(e)`: lấy 4 giá trị, `.trim()` bỏ khoảng trắng thừa, gọi `sendMessage()` → `insert` vào bảng **contacts**, rồi hiện toast và xoá form.

---

## Câu hỏi thầy hay hỏi (gợi ý trả lời)
- **Vì sao dùng Handlebars?** Giữ HTML gọn như bản tĩnh, chỉ thay chữ cố định bằng `{{...}}`. Không phải tự cộng chuỗi HTML trong JS.
- **`{{ }}` khác `{{{ }}}` thế nào?** Hai ngoặc thì ký tự HTML bị "escape", hiện ra dạng chữ (an toàn). Ba ngoặc thì in thẳng HTML, chỉ dùng cho nội dung tin cậy như description.
- **Vì sao web đọc được dữ liệu mà không cần đăng nhập?** Supabase bật RLS. Mình tạo policy "Enable read access for all users" (SELECT) cho các bảng hiển thị, và policy INSERT cho `subscriptions` và `contacts`. Không có policy SELECT cho `contacts`/`subscriptions` nên người ngoài không đọc được email đã gửi.
- **`!inner` để làm gì?** Biến phép nối thành INNER JOIN. Nhờ vậy điều kiện `.eq("category.type","blogs")` loại hẳn các bài không phải blog. Không có `!inner` thì vẫn trả về mọi bài, chỉ có `category = null`.
- **`information_category_id_fkey` là gì?** Tên khoá ngoại. Ghi rõ để Supabase biết nối bảng theo đường nào, nhất là khi 2 bảng có nhiều khoá ngoại với nhau.
- **`Promise.all` để làm gì?** Gửi nhiều truy vấn cùng lúc, chờ tất cả xong mới render, nên nhanh hơn gọi lần lượt.
