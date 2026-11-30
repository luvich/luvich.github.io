import type { labs } from './lab-catalog';

type LabId = typeof labs[number][0];
type Locale = 'vi' | 'en';
type Copy = { category: string; question: string; description: string };
export const labPresentation = {
  tensor: {
    vi: {category:'Đại số đa tuyến tính', question:'Điều gì nằm bên trong một tensor?', description:'Thay đổi kích thước, sửa từng phần tử và ghép các fiber thành ma trận unfolding theo ba mode.'},
    en: {category:'Multilinear algebra', question:'What is inside a tensor?', description:'Change dimensions, edit entries and assemble fibers into matrices along all three modes.'},
  },
  determinant: {
    vi: {category:'Hình học', question:'Vì sao một hình vuông có thể mất chiều?', description:'Thay đổi phép biến đổi và quan sát hình vuông đơn vị suy biến khi định thức bằng 0.'},
    en: {category:'Geometry', question:'How can a square lose a dimension?', description:'Change a transformation and watch a unit square degenerate when the determinant is zero.'},
  },
  'matrix-completion': {
    vi: {category:'Dữ liệu & nghiên cứu', question:'Ba con số có đủ để tìm số thứ tư?', description:'Thử điền ô còn thiếu của ma trận 2 × 2, rồi tìm hiểu giả thiết hạng 1 giúp xác định nghiệm thế nào.'},
    en: {category:'Data & research', question:'Can three numbers determine the fourth?', description:'Fill a missing entry of a 2 × 2 matrix and see how the rank-one assumption determines it.'},
  },
  'lights-out': {
    vi: {category:'Trò chơi & logic', question:'Bạn có thể tắt hết những vì sao?', description:'Mỗi lần chạm đổi trạng thái một ô và các ô kề cạnh. Hãy thử đưa cả bảng về trạng thái tắt.'},
    en: {category:'Games & logic', question:'Can you switch off every star?', description:'Each move toggles a cell and its edge neighbours. Try turning the whole board off.'},
  },
  'linear-transform': {
    vi: {category:'Đại số tuyến tính', question:'Một ma trận biến đổi hình vuông ra sao?', description:'Điều chỉnh bốn phần tử của ma trận 2 × 2 để quan sát ảnh của hai vector cơ sở, diện tích và hạng.'},
    en: {category:'Linear algebra', question:'How does a matrix transform a square?', description:'Adjust four entries of a 2 × 2 matrix to explore the images of basis vectors, area and rank.'},
  },
  quadratic: {
    vi: {category:'Hàm số', question:'Khi nào parabol cắt trục hoành?', description:'Thay đổi a, b, c và quan sát đồ thị, biệt thức cùng các giao điểm với trục hoành.'},
    en: {category:'Functions', question:'When does a parabola cross the x-axis?', description:'Change a, b and c to explore the graph, discriminant and x-intercepts.'},
  },
  chart: {
    vi: {category:'Dữ liệu & trực quan hóa', question:'Một điểm dữ liệu kể câu chuyện gì?', description:'Chọn từng điểm trên biểu đồ, đọc tọa độ và đối chiếu với bảng dữ liệu.'},
    en: {category:'Data & visualization', question:'What does a data point tell us?', description:'Select points on a chart, inspect their coordinates and compare them with the data table.'},
  },
  'geometry-3d': {
    vi: {category:'Hình học không gian', question:'Vector để lại chiếc bóng nào?', description:'Xoay không gian, thay đổi vector và pháp tuyến của mặt phẳng để khám phá hình chiếu trực giao.'},
    en: {category:'Spatial geometry', question:'What shadow does a vector cast?', description:'Rotate the scene and vary a vector and plane normal to explore orthogonal projection.'},
  },
  figure: {
    vi: {category:'Công cụ trực quan', question:'Bạn nhìn thấy gì trong một hình vẽ?', description:'Phóng to hình minh họa và chọn từng điểm chú thích để khám phá các vector cơ sở và diện tích.'},
    en: {category:'Visual tools', question:'What can you see in a diagram?', description:'Zoom into an illustration and select markers to explore basis vectors and area.'},
  },
  'image-compare': {
    vi: {category:'Công cụ trực quan', question:'Hai hình khác nhau ở đâu?', description:'Kéo đường phân cách để so sánh hình vuông và ảnh của nó sau phép biến đổi trượt.'},
    en: {category:'Visual tools', question:'What changed between two images?', description:'Drag the divider to compare a square with its image after a shear transformation.'},
  },
} satisfies Record<LabId, Record<Locale, Copy>>;
