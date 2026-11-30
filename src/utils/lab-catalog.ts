// Shared public experiments for the catalog, search and embed routes.
export const labs=[
 ['tensor','Chơi với tensor','Play with tensors','tensor slice lát cắt 3D fiber unfolding matricization trải phẳng phần tử mode'],
 ['determinant','Khi diện tích biến mất','When area disappears','determinant định thức rank hạng diện tích'],
 ['matrix-completion','Một ô chưa biết','A missing entry','matrix completion khôi phục ma trận dữ liệu rank'],
 ['lights-out','Tắt những vì sao','Switch off the stars','lights out game puzzle câu đố'],
 ['linear-transform','Biến đổi tuyến tính','Linear transformation','matrix ma trận shear reflection ánh xạ'],
 ['quadratic','Hàm bậc hai','Quadratic function','parabola parabol nghiệm biệt thức'],
 ['chart','Biểu đồ tương tác','Interactive chart','scatter line bar dữ liệu biểu đồ'],
 ['geometry-3d','Bóng của một vector','Shadow of a vector','projection hình chiếu vector 3D geometry'],
 ['figure','Hình có chú thích','Annotated figure','hotspots hình ảnh'],
 ['image-compare','So sánh hình ảnh','Image comparison','before after trước sau shear'],
] as const;

// Standalone figure demos need descriptive alt text and, for the annotated
// figure, a sample set of hotspots. Keep authored embed validation unchanged.
export function catalogLabPath(locale: 'vi' | 'en', id: typeof labs[number][0]): string {
  const path = `/lab-embed/${locale}/${id}/`;
  const vi=locale==='vi';
  if (id==='figure') {
    const params=new URLSearchParams({
      alt:vi?'Hình vuông trên hệ trục tọa độ với hai vector cơ sở.':'A square on coordinate axes with two basis vectors.',
      hotspots:vi?'37.5:27.8:Vector thứ hai:Đầu mút của vector cơ sở theo trục y.|62.5:72.2:Vector thứ nhất:Đầu mút của vector cơ sở theo trục x.|50:50:Diện tích:Miền bên trong hình vuông đơn vị.':'37.5:27.8:Second vector:Endpoint of the basis vector along y.|62.5:72.2:First vector:Endpoint of the basis vector along x.|50:50:Area:Interior of the unit square.',
    });
    return `${path}?${params}`;
  }
  if (id==='image-compare') {
    const params=new URLSearchParams({
      alt:vi?'Hình vuông trước phép biến đổi.':'Square before the transformation.',
      afterAlt:vi?'Hình bình hành sau phép biến đổi trượt.':'Parallelogram after the shear transformation.',
    });
    return `${path}?${params}`;
  }
  return path;
}
