// Đọc màu/font từ CSS token của theme đang dùng, cho phần vẽ ảnh canvas.
// File này không import gì để module nào cũng dùng được mà không tạo vòng import.
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

let probe;

// Đổi màu CSS bất kỳ sang [r, g, b]. Bản build rút gọn màu trong CSS (#ffffff → #fff, có khi thành tên màu),
// nên không tự tách mã hex mà nhờ canvas chuẩn hoá: fillStyle đọc lại luôn là '#rrggbb' hoặc 'rgba(r, g, b, a)'.
function toRgb(color) {
  probe ??= document.createElement('canvas').getContext('2d');
  probe.fillStyle = '#000000';
  probe.fillStyle = color;
  const value = probe.fillStyle;
  if (value.startsWith('#')) {
    const n = parseInt(value.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  return value.match(/[\d.]+/g).slice(0, 3).map(Number);
}

// Màu CSS + độ trong suốt → chuỗi rgba() cho canvas.
export const rgba = (color, a) => {
  const [r, g, b] = toRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};
