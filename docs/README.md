# Tài liệu TestFlow

## Lộ trình ôn trước buổi bảo vệ (đọc theo thứ tự)

| # | Đọc | Để làm gì | Thời gian |
| --- | --- | --- | --- |
| 1 | **[on-tap/ON_VAN_DAP.md](on-tap/ON_VAN_DAP.md)** | **Tệp chính.** Câu trả lời mẫu xếp theo đúng 4 tiêu chí chấm vấn đáp (4 điểm), có số liệu cần thuộc và checklist nộp bài | 1–2 giờ |
| 2 | [KICH_BAN_DEMO.md](KICH_BAN_DEMO.md) | Demo 5 phút, 9 bước, kèm câu nói gợi ý cho từng bước | 30 phút, diễn tập 2 lần |
| 3 | [on-tap/BAN_CHAT_DE_TAI.md](on-tap/BAN_CHAT_DE_TAI.md) | Hiểu nghiệp vụ kiểm thử hồi quy qua 14 tình huống | Khi cần hiểu sâu |
| 4 | [on-tap/HIEU_DU_AN.md](on-tap/HIEU_DU_AN.md) | Đi theo code từng dòng; bài tự sửa code để luyện | Khi cần hiểu sâu |

## Tài liệu khác

| Cần gì | Mở tệp |
| --- | --- |
| **Hồ sơ nộp** (báo cáo, slide, phiếu tự đánh giá, tiến độ: Word/PowerPoint/PDF) | [../../HO_SO_NOP](../../HO_SO_NOP) (ngoài thư mục mã nguồn) |
| **Hướng dẫn sử dụng** cho người dùng, kèm ví dụ thực tế từ đầu đến cuối | [HUONG_DAN_SU_DUNG.md](HUONG_DAN_SU_DUNG.md) |
| Nội dung báo cáo dạng Markdown (nguồn để dựng file Word) | [bao-cao/](bao-cao) và [CHUONG_2_PHAN_TICH_THIET_KE.md](CHUONG_2_PHAN_TICH_THIET_KE.md) |
| Tiến độ hoàn thành và danh mục hồ sơ | [TIEN_DO_HOAN_THANH.md](TIEN_DO_HOAN_THANH.md) |
| Kế hoạch dự án ban đầu (WBS, mốc, rủi ro) | [KE_HOACH_DU_AN.md](KE_HOACH_DU_AN.md) |
| Minh chứng: nhật ký kiểm thử, số liệu hiệu năng, sao lưu phục hồi, CSV mẫu | [ket-qua/](ket-qua) |
| Sơ đồ (SVG, PNG) và ảnh giao diện | [diagrams/](diagrams), [screenshots/](screenshots) |

**Dựng lại toàn bộ hồ sơ nộp** sau khi sửa nội dung Markdown (cần Microsoft Word và PowerPoint):

```bash
cd docs/build
npm install
npm run all
```
