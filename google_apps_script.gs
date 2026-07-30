/**
 * GOOGLE APPS SCRIPT - Nhận đơn hàng từ website RÕ MỘC và ghi vào Google Sheet.
 *
 * Ghi vào các cột theo đúng thứ tự bảng đơn hàng hiện có của bạn (KHÔNG có SĐT/Địa chỉ):
 * Tên | Ngày lấy | Phân Loại | Size | Số Lượng | Đánh giá | Ghi chú
 * (Cột "Đánh giá" để trống, bạn tự chấm sao sau khi khách nhận cà phê).
 *
 * TẠI SAO TRƯỚC ĐÓ NÓ TẠO SHEET/TAB MỚI:
 * Bản code cũ dùng SpreadsheetApp.getActiveSpreadsheet() + tìm tab theo TÊN.
 * Nếu Apps Script không được tạo từ đúng file Sheet gốc (hoặc tên tab không khớp),
 * nó sẽ tự chèn một tab mới toanh (hoặc ghi nhầm sang file khác) thay vì dùng bảng có sẵn.
 * Bản dưới đây SỬA TẬN GỐC bằng cách trỏ thẳng vào ID của đúng file Sheet bạn đưa,
 * và luôn dùng tab ĐẦU TIÊN (gid=0) trong file đó — không tự tạo tab/file nào cả.
 *
 * CÁCH CÀI ĐẶT / CẬP NHẬT:
 * 1. Mở đúng Google Sheet bạn muốn nhận đơn:
 *    https://docs.google.com/spreadsheets/d/1wXOMuPQYhcUl3VfiIf721DsWWwfKiz36H_4J55Uco5Q/edit
 * 2. Vào menu Tiện ích mở rộng (Extensions) > Apps Script.
 * 3. Xoá hết code cũ trong Code.gs, dán toàn bộ nội dung file này vào.
 * 4. Bấm Lưu (biểu tượng đĩa mềm).
 * 5. Bấm "Triển khai" (Deploy) > "Quản lý bản triển khai" (Manage deployments)
 *    > bấm biểu tượng bút chì để sửa bản deploy hiện có > Version chọn "New" > Deploy.
 *    (Nếu chưa từng deploy: Deploy > New deployment > Type = Web app,
 *    Execute as = Me, Who has access = Anyone).
 * 6. URL Web App giữ nguyên như cũ nếu bạn "sửa bản deploy hiện có" ở bước 5
 *    — không cần đổi GOOGLE_SHEET_WEBHOOK_URL trong file HTML.
 * 7. Vào lại Google Sheet, XOÁ tay tab/sheet lạ đã bị tạo nhầm trước đó (nếu có).
 */

// ID lấy từ URL sheet bạn cung cấp — trỏ thẳng vào ĐÚNG file này, không phụ thuộc
// việc Apps Script được tạo/bind từ đâu.
const SPREADSHEET_ID = '1wXOMuPQYhcUl3VfiIf721DsWWwfKiz36H_4J55Uco5Q';

// Luôn ghi vào tab đầu tiên của file (ứng với gid=0 trong URL bạn gửi).
// Nếu bảng đơn hàng của bạn nằm ở tab khác, đổi số này (0 = tab thứ 1, 1 = tab thứ 2, ...).
const SHEET_INDEX = 0;

function doPost(e) {
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = spreadsheet.getSheets()[SHEET_INDEX];

    const data = JSON.parse(e.postData.contents);
    const items = Array.isArray(data.items) && data.items.length ? data.items : [data];

    items.forEach(function (item) {
      sheet.appendRow([
        data.name || '',
        data.pickupDate || '',
        item.category || '',
        item.size || '',
        item.quantity || 0,
        '', // Đánh giá - quán tự chấm sau khi khách nhận cà phê
        item.note || ''
      ]);
    });

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
