// Đọc màu/font từ CSS token của theme đang dùng, cho phần vẽ ảnh canvas.
// File này không import gì để module nào cũng dùng được mà không tạo vòng import.
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

// Hex 6 chữ số + độ trong suốt → chuỗi rgba() cho canvas.
export const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
