# LỜI MỞ ĐẦU

## 1. Lý do chọn đề tài

Một chức năng đã chạy đúng ở phiên bản trước vẫn có thể hỏng sau khi lập trình viên sửa mã hoặc thêm tính năng. Để phát hiện hiện tượng "thụt lùi" này, trước mỗi lần phát hành nhóm phát triển phải chạy lại các ca kiểm thử cũ, gọi là kiểm thử hồi quy. Với nhóm nhỏ, bảng tính là cách quản lý phổ biến nhưng bộc lộ hạn chế khi cùng một bộ ca được chạy qua nhiều phiên bản: phải sao chép sheet thủ công, sửa ca làm lệch kết quả cũ, khó biết ca nào vừa hỏng so với lần trước. Case study của TestRail về doanh nghiệp Photron cho thấy đúng các khó khăn này khi quản lý kiểm thử bằng nhiều tệp Excel [2].

Đề tài "Xây dựng ứng dụng web quản lý ca kiểm thử và theo dõi kết quả kiểm thử hồi quy TestFlow" được chọn để giải quyết vấn đề trên ở quy mô nhóm 2–5 người. Đề tài phù hợp với học phần vì vận dụng đầy đủ quy trình phát triển phần mềm, đồng thời nghiệp vụ của nó chính là kiểm thử phần mềm.

## 2. Mục tiêu, đối tượng và phạm vi

Mục tiêu là xây dựng ứng dụng web TestFlow giúp lưu ca kiểm thử, tổ chức đợt kiểm thử theo phiên bản, ghi kết quả và tự động chỉ ra ca thụt lùi giữa các phiên bản; sản phẩm chạy được trên máy cá nhân bằng một lệnh. Chỉ tiêu cụ thể: sáu nhóm chức năng; hai vai trò Admin và Tester được kiểm tra quyền tại backend; sửa hoặc xoá ca gốc không làm thay đổi lịch sử các đợt đã chạy; dữ liệu mẫu 2 dự án, tối thiểu 30 ca, 3 đợt; tối thiểu 30 tình huống kiểm thử và 3 luồng kiểm thử đầu cuối; p95 thời gian phản hồi dưới 1 giây với 1.000 ca và 5 người dùng đồng thời.

Đối tượng sử dụng là lập trình viên, sinh viên và nhóm kiểm thử nhỏ thực hiện kiểm thử thủ công. Ngoài phạm vi: tự động chạy kiểm thử, tích hợp Jira/GitHub, đính kèm tệp và mô hình nhiều tổ chức. Dữ liệu thử nghiệm do sinh viên tự xây dựng.

## 3. Ý nghĩa thực tiễn và điểm mới

TestFlow thay bảng tính bằng một nơi lưu tập trung có phân quyền, nhưng điểm khác biệt nằm ở cách theo dõi hồi quy:

- **Bản chụp ca theo đợt:** lịch sử kiểm thử luôn phản ánh đúng nội dung ca tại thời điểm thực hiện.
- **So sánh tự động với đợt trước:** chỉ ra ca thụt lùi kể cả khi tỷ lệ đạt chung vẫn tăng.
- **Ma trận hồi quy và bảng điều khiển:** xem trạng thái từng ca qua nhiều phiên bản, phát hiện ca chập chờn, theo dõi xu hướng tỷ lệ đạt bằng biểu đồ.
- **Kiểm thử lại ca lỗi bằng một thao tác:** tạo đợt mới chỉ gồm các ca Không đạt hoặc Bị chặn của đợt trước.

## 4. Cấu trúc báo cáo

Ngoài lời mở đầu, kết luận, phụ lục và tài liệu tham khảo, báo cáo gồm ba chương. **Chương 1** trình bày cơ sở lý thuyết về kiểm thử hồi quy, công nghệ sử dụng và khảo sát công cụ liên quan. **Chương 2** phân tích yêu cầu và thiết kế hệ thống: Use Case, Activity, kiến trúc, biểu đồ lớp, Sequence, cơ sở dữ liệu, API và giao diện. **Chương 3** trình bày kết quả cài đặt, kiểm thử ở ba mức, đo hiệu năng và đánh giá mức độ hoàn thành.
