// Bọc async route handler để tự động bắt lỗi và chuyển sang Express error handler
// Thay vì try/catch lặp lại trong mỗi handler
export default function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
