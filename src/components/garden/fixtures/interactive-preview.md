# Interactive content / Nội dung tương tác

Một mô hình có thể xuất hiện ngay giữa bài viết, không cần tự lập trình.

## 1. Lát cắt của tensor

Thay đổi lát cắt theo trục $k$.

::lab{kind="tensor" lang="vi"}

## 2. Định thức

Thử đưa hệ số $t$ về 0.

::lab{kind="determinant" lang="vi"}

## 3. Khôi phục ma trận

Thử giả thiết hạng 1.

::lab{kind="matrix-completion" lang="vi"}

## 4. Trò chơi logic

Tắt cả chín ngôi sao.

::lab{kind="lights-out" lang="vi"}

## 5. Kiểm tra nhiều mô hình độc lập

Một mô hình khác cùng loại, bằng tiếng Anh.

::lab{kind="determinant" lang="en"}

## 6. Biến đổi tuyến tính — tùy chỉnh ma trận

Hai cấu hình độc lập. Nút đặt lại khôi phục ma trận do tác giả chọn.

::lab{kind="linear-transform" lang="vi" a="1" b="0.5" c="0" d="1"}

::lab{kind="linear-transform" lang="en" a="1" b="0" c="0" d="-1"}

## 7. Khám phá hàm bậc hai

::lab{kind="quadratic" lang="vi" a="1" b="0" c="-1"}

## 8. Biểu đồ tương tác

Dữ liệu giả lập dùng để kiểm thử, không phải kết quả nghiên cứu.

::lab{kind="chart" lang="vi" mode="line" data="0:2,1:4,2:3,3:7,4:6" title="Một chuỗi quan sát" xLabel="Bước" yLabel="Giá trị"}

::lab{kind="chart" lang="vi" mode="bar" data="1:-3,2:4,3:0,4:2,5:-1" title="Giá trị âm và dương" xLabel="Nhóm" yLabel="Giá trị"}

::lab{kind="chart" lang="en" mode="scatter" data="1:2,2:4,2:3,3:7,4:6,5:8" title="Paired observations" xLabel="Input" yLabel="Output"}

## 9. Hình học 3D

Thay đổi vector và pháp tuyến của mặt phẳng qua gốc tọa độ. Hai mô hình có thông số ban đầu độc lập.

::lab{kind="geometry-3d" lang="vi" x="1.5" y="1" z="2" nx="0" ny="0" nz="1"}

::lab{kind="geometry-3d" lang="en" x="1" y="2" z="0.5" nx="1" ny="1" nz="1"}

## 10. Hình ảnh tương tác

Hình minh họa được tạo riêng để kiểm thử, không phải bài xuất bản.

::lab{kind="figure" lang="vi" src="/images/luvich-figures/square.svg" alt="Hình vuông trên lưới tọa độ với hai vector cơ sở" title="Khám phá hình vuông" hotspots="37.5:72.2:Gốc tọa độ:Hai vector xuất phát từ cùng một điểm|62.5:72.2:Vector thứ nhất:Vector nằm ngang|37.5:27.8:Vector thứ hai:Vector thẳng đứng"}

::lab{kind="image-compare" lang="vi" src="/images/luvich-figures/square.svg" after="/images/luvich-figures/shear.svg" alt="Hình vuông ban đầu" afterAlt="Hình bình hành sau phép biến đổi xiên" title="Trước và sau phép biến đổi xiên" beforeLabel="Hình vuông" afterLabel="Hình bình hành"}

::lab{kind="image-compare" lang="en" src="/images/luvich-figures/square.svg" after="/images/luvich-figures/shear.svg" alt="Original square" afterAlt="Sheared parallelogram" title="Before and after shear"}
