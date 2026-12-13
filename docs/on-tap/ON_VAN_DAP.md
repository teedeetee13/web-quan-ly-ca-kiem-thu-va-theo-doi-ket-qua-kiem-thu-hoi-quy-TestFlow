# Ôn vấn đáp TestFlow theo đúng thang điểm

> **Tệp này là tệp chính để ôn.** Phần vấn đáp được **4/10 điểm**, chia thành 4 tiêu chí, mỗi tiêu chí 1 điểm (đề thi BM.T01, mục 3).
> Tài liệu được sắp theo đúng 4 tiêu chí đó. Mỗi câu có 3 phần: **câu trả lời mẫu** (nói trong khoảng 30 giây), **chỉ vào đâu** (file và dòng code, hình trong báo cáo, mã kiểm thử), và **câu hỏi nối tiếp** giảng viên hay hỏi thêm.
>
> Muốn hiểu sâu hơn thì đọc tiếp: [BAN_CHAT_DE_TAI.md](BAN_CHAT_DE_TAI.md) (nghiệp vụ, học qua tình huống) → [HIEU_DU_AN.md](HIEU_DU_AN.md) (đi theo code từng dòng).

| Tiêu chí | Giảng viên chấm điều gì | Mục |
| --- | --- | --- |
| 3.1 (1đ) | Liên hệ giữa Use Case, Activity, Class và Sequence | [Phần 2](#phần-2-tiêu-chí-31--liên-hệ-use-case--activity--class--sequence) |
| 3.2 (1đ) | Giải thích công nghệ, framework, thư viện, thuật toán | [Phần 3](#phần-3-tiêu-chí-32--công-nghệ-thư-viện-thuật-toán) |
| 3.3 (1đ) | Luồng xử lý, cấu trúc lớp, mô hình dữ liệu, kiến trúc | [Phần 4](#phần-4-tiêu-chí-33--luồng-xử-lý-mô-hình-dữ-liệu-kiến-trúc) |
| 3.4 (1đ) | Hạn chế và hướng phát triển (khả thi, thực tế) | [Phần 5](#phần-5-tiêu-chí-34--hạn-chế-và-hướng-phát-triển) |

---

## Phần 0. Công thức trả lời mọi câu hỏi

**Kết luận → Lý do → Chỉ vào bằng chứng.** Nói câu trả lời trước, giải thích sau, cuối cùng mở code hoặc chạy thử.

> Ví dụ. Câu hỏi: "Sửa ca gốc thì lịch sử có đổi không?"
> - **Kết luận:** Không đổi.
> - **Lý do:** Lúc tạo đợt, hệ thống chép nội dung ca sang bảng `RunCase`. Màn hình đợt và báo cáo chỉ đọc bản chép này.
> - **Chỉ vào:** `runs.service.ts` dòng 152–165. Trên giao diện, ca TC_LOGIN_02 hiện có 4 bước, còn hai đợt cũ vẫn hiển thị 3 bước.

Ba điều cần tránh:
1. **Đọc thuộc lòng định nghĩa.** Giảng viên muốn nghe lý do gắn với dự án của mình, không phải định nghĩa trong giáo trình.
2. **Nói "em dùng X vì X phổ biến".** Hãy nêu vấn đề trước, rồi mới nói công cụ giải quyết vấn đề đó như thế nào.
3. **Đoán khi không biết.** Hãy nói rõ: "Phần này em chưa làm; nếu làm, em sẽ làm theo hướng…" (xem [Phần 6](#phần-6-câu-hỏi-bẫy-và-cách-xử-lý)).

---

## Phần 1. Giới thiệu 60 giây (học thuộc ý, không cần thuộc từng chữ)

> "Đề tài của em là **TestFlow**, ứng dụng web quản lý ca kiểm thử và theo dõi **kiểm thử hồi quy** cho nhóm phát triển nhỏ từ 2 đến 5 người.
>
> **Vấn đề:** sửa một chức năng có thể làm hỏng chức năng khác vốn đang chạy đúng. Vì vậy, trước mỗi lần phát hành, nhóm phải chạy lại các ca cũ. Nếu quản lý bằng Excel thì sửa ca là lịch sử bị lệch, mã ca bị trùng, ai cũng sửa được kết quả đã chốt, và phải tự đối chiếu xem ca nào bị thụt lùi.
>
> **Giải pháp** có 3 điểm chính. Một, **chụp lại nội dung ca** lúc tạo đợt, nên sửa hay xoá ca gốc thì lịch sử vẫn đúng. Hai, **đóng đợt là chốt sổ**, và mọi kiểm tra quyền đều nằm ở backend. Ba, **so sánh với đợt trước** để chỉ đích danh ca bị thụt lùi, kể cả khi tỷ lệ đạt chung vẫn tăng.
>
> **Công nghệ:** React và TypeScript ở giao diện, NestJS ở REST API, Prisma và PostgreSQL ở CSDL. Hệ thống có 8 bảng, 32 API và 12 màn hình.
>
> **Kiểm thử:** 15 unit test, 47 tình huống kiểm thử API trên CSDL thật, 3 luồng E2E trên trình duyệt, tất cả đều đạt. Với 1.000 ca và 5 người dùng đồng thời, p95 đo được là 33 ms."

**Phạm vi phải nói rõ nếu bị hỏi:** TestFlow hỗ trợ **kiểm thử thủ công**. Nó không tự chạy kiểm thử, không quản lý lỗi (bug), và không tự quyết định có phát hành hay không.

---

## Phần 2. Tiêu chí 3.1: Liên hệ Use Case, Activity, Class, Sequence

### 2.1. Mỗi biểu đồ trả lời một câu hỏi khác nhau

| Biểu đồ | Câu hỏi nó trả lời | Trong TestFlow | Hình |
| --- | --- | --- | --- |
| **Use Case** | **Ai** làm **gì** với hệ thống? | 2 tác nhân, 13 Use Case; Admin kế thừa Tester | 2.2 đến 2.6 |
| **Activity** | Công việc diễn ra theo **trình tự** nào, rẽ nhánh ở đâu? | Một vòng hồi quy: tạo đợt → chạy từng ca → ghi kết quả → thống kê → đóng đợt | 2.7 |
| **Class** | Có những **đối tượng và dữ liệu** nào, quan hệ ra sao? | 8 lớp thực thể, 4 kiểu liệt kê (enum) | 2.9 |
| **Sequence** | Các đối tượng **trao đổi thông điệp** với nhau thế nào theo thời gian? | Đăng nhập và kiểm tra quyền; tạo đợt; ghi kết quả | 2.10 đến 2.12 |

**Câu nói chốt:** "Use Case cho biết **cần làm gì**. Activity mô tả **quy trình nghiệp vụ** của Use Case đó. Class cho biết **dữ liệu và đối tượng** tham gia. Sequence cho thấy **các đối tượng ấy gọi nhau** theo thời gian để thực hiện Use Case. Cuối cùng, mỗi thông điệp trong Sequence ứng với một hàm có thật trong code."

### 2.2. Đi xuyên suốt một Use Case (phải trình bày được không cần nhìn tài liệu)

**Luồng chính: UC09 Tạo đợt kiểm thử.** Đây là luồng giảng viên dễ hỏi nhất, vì nó chứa điểm thiết kế quan trọng nhất là bản chụp.

| Tầng | UC09 Tạo đợt thể hiện ở đó như thế nào |
| --- | --- |
| Yêu cầu | FR04.1; quy tắc BR05 (dự án không lưu trữ), BR10 (ít nhất 1 ca, cùng dự án, không trùng), BR11 (một giao dịch) |
| **Use Case** | Hình 2.6: UC09 «include» Chọn ca và «include» Lưu bản chụp, vì hai phần này **luôn** xảy ra. Đặc tả ở Bảng 2.7 |
| **Activity** | Hình 2.7: nút quyết định "Dự án đang hoạt động?" → "Có ít nhất 1 ca hợp lệ?" → hành động "Tạo đợt + bản chụp trong một giao dịch" |
| **Class** | `Project` 1 ◆── * `TestRun` 1 ◆── 1..* `RunCase` 1 ◆── 1 `TestResult`; `RunCase` ‥> `TestCase` (0..1, "chụp từ") |
| **Sequence** | Hình 2.11: `RunsController` → `RunsService.create()` → `ProjectsService.getWritable()` → đọc N ca → **khối giao dịch**: INSERT TestRun, rồi với mỗi ca INSERT RunCase và TestResult |
| **Code** | [runs.service.ts:135-170](../../backend/src/runs/runs.service.ts) hàm `create`; [projects.service.ts:48](../../backend/src/projects/projects.service.ts) hàm `getWritable` |
| **Kiểm thử** | TS-27 đến TS-32 (TS-30: chọn ca của dự án khác thì trả 400 và không để lại đợt dở dang) |

Làm tương tự cho hai luồng còn lại:

| | UC10 Ghi kết quả | UC01 Đăng nhập, rồi gọi API chỉ dành cho Admin |
| --- | --- | --- |
| Quy tắc | BR13 (đợt đã đóng thì không ghi), BR14 (Không đạt/Bị chặn phải có mô tả) | BR01, BR02 (tài khoản bị khoá bị chặn ngay) |
| Use Case | Bảng 2.8 | Bảng 2.5 |
| Activity | Nhánh "Kết quả?" → Đạt / Không đạt kèm kết quả thực tế / Bị chặn kèm lý do | (đăng nhập là luồng tuyến tính, không vẽ Activity riêng) |
| Class | `TestResult` (status, actualResult, note, executedBy) | `User` (passwordHash, role, isActive) |
| Sequence | Hình 2.12: hai nhánh `alt` cho BR13 và BR14 | Hình 2.10: `alt` sai mật khẩu → 401; `alt` không phải Admin → 403 |
| Code | [results.service.ts:15](../../backend/src/runs/results.service.ts) (đợt đóng), dòng 22 (BR14), dòng 36 (upsert) | [auth.service.ts:15-28](../../backend/src/auth/auth.service.ts), [jwt-auth.guard.ts:45-51](../../backend/src/common/guards/jwt-auth.guard.ts), [roles.guard.ts:20](../../backend/src/common/guards/roles.guard.ts) |
| Kiểm thử | TS-33 đến TS-36, TS-41 | TS-01 đến TS-06, TS-14 |

Bảng truy vết đầy đủ từ yêu cầu → Use Case → API → kiểm thử nằm ở **Bảng 2.14** trong báo cáo. Nên đánh dấu sẵn trang này trên bản in.

### 2.3. Câu hỏi nối tiếp thường gặp

| Câu hỏi | Trả lời mẫu |
| --- | --- |
| «include» khác «extend»? | «include» là phần **bắt buộc**, luôn xảy ra (tạo đợt luôn gồm lưu bản chụp). «extend» là phần **tuỳ chọn** (xuất CSV mở rộng xem thống kê, chỉ xảy ra khi người dùng bấm). Mũi tên include đi từ Use Case gốc tới phần con; mũi tên extend đi từ phần mở rộng **về** Use Case gốc. |
| Vì sao Admin **kế thừa** Tester mà không vẽ hai tác nhân riêng? | Admin làm được mọi việc của Tester, cộng thêm quản lý tài khoản và lưu trữ dự án. Dùng quan hệ khái quát hoá thì khỏi phải vẽ lại mọi Use Case cho Admin. Trong code, điều này ứng với việc route không gắn `@Roles` thì mọi người đã đăng nhập đều dùng được. |
| Activity khác Sequence thế nào? | Activity mô tả **quy trình nghiệp vụ** từ góc nhìn người dùng, không quan tâm đối tượng nào xử lý. Sequence mô tả **đối tượng nào gọi đối tượng nào**, theo thứ tự thời gian, ở mức kỹ thuật. Cùng một Use Case có thể có cả hai. |
| Vì sao `Project ◆ TestSuite` là hợp thành (composition) mà `TestSuite ◇ TestCase` là kết tập (aggregation)? | Bộ không thể tồn tại ngoài dự án, nên dùng hợp thành. Bộ chỉ dùng để **nhóm** ca, còn ca thực chất thuộc về dự án (mã ca duy nhất trong dự án) nên dùng kết tập. Vì vậy không cho xoá bộ khi bộ còn ca (BR09). |
| Vì sao `RunCase` → `TestCase` là 0..1, nét đứt? | Bản chụp tồn tại **độc lập** với ca gốc. Ca gốc bị xoá thì liên kết thành rỗng (`SET NULL`), còn bản chụp và kết quả vẫn giữ nguyên. |
| Biểu đồ lớp có Controller, Service không? | Hình 2.9 chỉ vẽ **lớp thực thể** (dữ liệu). Các lớp xử lý được trình bày ở Bảng 2.10 (mỗi module gồm một Controller và một Service) và xuất hiện làm "participant" trong các Sequence. |
| `close()` trong lớp `TestRun` ứng với code nào? | [runs.service.ts:211-221](../../backend/src/runs/runs.service.ts): chuyển trạng thái sang CLOSED và ghi `closedAt`. Nếu đợt đã đóng thì báo lỗi 400; không có hàm nào để mở lại. |

---

## Phần 3. Tiêu chí 3.2: Công nghệ, thư viện, thuật toán

### 3.1. Mỗi công cụ giải quyết vấn đề gì (vấn đề trước, công cụ sau)

| Tầng | Công cụ | Vấn đề nó giải quyết | Đã cân nhắc thay thế, vì sao không chọn |
| --- | --- | --- | --- |
| Ngôn ngữ | **TypeScript 5.7** | JavaScript không kiểm tra kiểu; gõ sai tên trường chỉ phát hiện khi chạy | Dùng chung một ngôn ngữ cho cả giao diện và máy chủ, nên một người làm cả hai phía nhanh hơn |
| Giao diện | **React 19 + Vite 6** | Cập nhật DOM bằng tay rất rối; Vite khởi động nhanh và tự tải lại khi sửa code | Vue/Angular cũng được; chọn React vì hệ sinh thái lớn và đã quen |
| Điều hướng | **React Router 7** | Ứng dụng một trang (SPA) cần nhiều đường dẫn như `/projects/:id`, `/runs/:id` | |
| API | **NestJS 11** | Express quá tự do, dự án lớn dần sẽ rối. NestJS ép theo cấu trúc Module, Controller, Service và có sẵn Guard, Pipe, Filter, DI | Express thuần: nhanh lúc đầu, nhưng phải tự dựng mọi thứ |
| Truy cập CSDL | **Prisma 6** | SQL viết tay dễ sai và kết quả không có kiểu. Prisma sinh client có kiểu từ `schema.prisma` và quản lý migration | TypeORM: decorator phức tạp hơn, kiểu dữ liệu yếu hơn |
| CSDL | **PostgreSQL 18** | Cần **ràng buộc** (UNIQUE, khoá ngoại), **giao dịch**, và kiểu **JSON** cho bản chụp | MongoDB: dữ liệu ở đây liên kết chặt nên cần khoá ngoại. MySQL cũng được, nhưng PostgreSQL hỗ trợ JSON và tìm kiếm không phân biệt hoa thường tốt hơn |
| Môi trường | **embedded-postgres** | Máy chấm không có sẵn PostgreSQL hay Docker | Vẫn là **PostgreSQL thật**, chỉ khác ở chỗ được khởi động bằng Node ([dev-db.mjs](../../backend/scripts/dev-db.mjs)) |
| Xác thực | **JWT** (`@nestjs/jwt`) | HTTP không nhớ ai đã đăng nhập. Token được **ký**, nên máy chủ kiểm tra được mà không cần lưu phiên | Session phía server: phải lưu trạng thái, khó tách giao diện và API ra hai nơi |
| Mật khẩu | **bcryptjs**, 10 vòng | Lộ CSDL thì không được lộ mật khẩu | SHA-256 quá **nhanh**, dễ bị dò. bcrypt cố tình chậm và có muối. Dùng bản `js` thuần để khỏi phải biên dịch native trên Windows |
| Kiểm tra dữ liệu | **class-validator + ValidationPipe** | Dữ liệu từ client không đáng tin | Khai báo luật ngay trên DTO; trường lạ bị từ chối (`forbidNonWhitelisted`) |
| Tài liệu API | **Swagger** (`/api/docs`) | Có tài liệu để thử API mà không cần giao diện | |
| Kiểm thử | **Jest, Supertest, Playwright** | Ba tầng kiểm thử: hàm thuần, API trên CSDL thật, trình duyệt thật | |

### 3.2. Các "thuật toán" và cơ chế trong dự án (phải giải thích được)

**a) Thống kê đợt: `computeStats`** ([runs.service.ts:25-38](../../backend/src/runs/runs.service.ts))
- Đếm số ca theo 4 trạng thái trong một lượt duyệt, độ phức tạp O(n).
- **Tiến độ** = (tổng − Chưa chạy) / tổng.
- **Tỷ lệ đạt** = Đạt / (Đạt + Không đạt). Mẫu số bằng 0 thì trả `null`, giao diện hiển thị "chưa có dữ liệu" (BR15).
- *Vì sao không chia cho tổng số ca?* Ca Chưa chạy và Bị chặn chưa nói gì về chất lượng phần mềm. Nếu chia cho tổng, chạy mới được nửa đợt thì tỷ lệ đạt đã trông như rất tệ.

**b) So sánh hồi quy: `compareRuns`** ([runs.service.ts:61-80](../../backend/src/runs/runs.service.ts))
- Đưa các ca của đợt trước vào một **Map** với khoá `id:<testCaseId>`. Nếu ca gốc đã bị xoá thì khoá là `code:<mã ca>`.
- Duyệt các ca của đợt hiện tại, tra trong Map với chi phí O(1), rồi phân loại: **thụt lùi** (trước Đạt, nay Không đạt), **đã sửa** (trước Không đạt, nay Đạt), **vẫn lỗi** (cả hai đợt Không đạt), **ca mới** (không có ở đợt trước).
- Độ phức tạp tổng là O(n + m), thay vì O(n × m) nếu dùng hai vòng lặp lồng nhau.
- "Đợt trước" là đợt **tạo liền trước** trong cùng dự án ([runs.service.ts:189-208](../../backend/src/runs/runs.service.ts)).
- Có **unit test** riêng, vì đây là hàm thuần, không cần CSDL.

**c) Bản chụp: snapshot** ([runs.service.ts:152-165](../../backend/src/runs/runs.service.ts), [schema.prisma:145](../../backend/prisma/schema.prisma))
- Chép mã, tên, tiền điều kiện, độ ưu tiên và các bước (dạng JSON `[{order, action, expected}]`) sang `RunCase`.

**d) Giao dịch** ([runs.service.ts:146-168](../../backend/src/runs/runs.service.ts))
- Đợt, N bản chụp và N kết quả được ghi trong **một lệnh `create` lồng nhau**. Prisma chạy lệnh này trong **một giao dịch**, nên hoặc đủ hết, hoặc không có gì.
- Sửa ca (thay toàn bộ các bước) dùng giao dịch tương tác `$transaction(async tx => …)` ([test-cases.service.ts:98](../../backend/src/test-cases/test-cases.service.ts)).

**e) JWT**
- Token gồm 3 phần `header.payload.signature`. Payload là `{ sub: id, role }`, được ký HS256 bằng `JWT_SECRET`, hết hạn sau 8 giờ.
- **Token được ký, không được mã hoá.** Ai cũng đọc được payload, nhưng không ai sửa được mà không làm hỏng chữ ký. Vì vậy không đưa dữ liệu bí mật vào payload.
- Máy chủ **đọc lại tài khoản trong CSDL ở mỗi yêu cầu** ([jwt-auth.guard.ts:45-51](../../backend/src/common/guards/jwt-auth.guard.ts)), nhờ vậy khoá tài khoản có hiệu lực ngay, không phải chờ token hết hạn.

**f) bcrypt** ([password.ts:4](../../backend/src/common/password.ts))
- 10 vòng nghĩa là 2^10 lần lặp. **Muối** ngẫu nhiên được lưu ngay trong chuỗi băm, nên hai người cùng mật khẩu vẫn ra hai bản băm khác nhau.
- So khớp bằng `bcrypt.compare`. Mật khẩu không bao giờ được giải ngược.

**g) CSV mở bằng Excel không lỗi dấu** ([reports.service.ts:20](../../backend/src/runs/reports.service.ts), dòng 114)
- Thêm **BOM** (`﻿`) ở đầu tệp UTF-8 để Excel trên Windows nhận đúng bảng mã.
- Bọc mỗi ô trong ngoặc kép và nhân đôi ngoặc kép bên trong (chuẩn RFC 4180), nên nội dung có dấu phẩy hay xuống dòng vẫn không làm vỡ cột.

### 3.3. Khái niệm NestJS (giải thích bằng ví dụ quán ăn)

| Khái niệm | Ví dụ | Trong dự án |
| --- | --- | --- |
| Module | Một khu bếp | Mỗi chức năng một thư mục trong `backend/src/` |
| Controller | Người phục vụ: nhận món, **không nấu** | `*.controller.ts` |
| Service | Đầu bếp: luật nghiệp vụ nằm ở đây | `*.service.ts` |
| DTO + Pipe | Phiếu gọi món phải ghi đúng mẫu | `dto/*.dto.ts`, [setup-app.ts:19-31](../../backend/src/setup-app.ts) |
| Guard | Bảo vệ cửa | [app.module.ts:17-18](../../backend/src/app.module.ts): xác thực trước, phân quyền sau |
| Filter | Đổi lỗi thô thành câu dễ hiểu | [prisma-exception.filter.ts:11](../../backend/src/common/filters/prisma-exception.filter.ts): lỗi P2002 thành 409 |
| Dependency Injection | Không tự đi mua dụng cụ, cần gì thì xin là được cấp | Constructor của `RunsService` xin `PrismaService` và `ProjectsService` |

**Vì sao tách Controller và Service?** Service không biết gì về HTTP, nên kiểm thử riêng được và dùng lại được. Ví dụ, hàm `getWritable` được viết một lần và dùng ở nhiều service.

### 3.4. Câu hỏi nối tiếp thường gặp

| Câu hỏi | Trả lời mẫu |
| --- | --- |
| JWT có mã hoá không? Lưu ở đâu? | Không mã hoá, chỉ ký. Token được lưu ở `localStorage` ([api.ts:7-9](../../frontend/src/api.ts)) và gắn vào header `Authorization: Bearer` ở mọi yêu cầu (dòng 44). Đây là một hạn chế, xem Phần 5. |
| Đăng xuất làm gì khi JWT không lưu phía server? | Client xoá token. Token cũ vẫn hợp lệ cho đến khi hết hạn; muốn chặn ngay thì Admin khoá tài khoản, guard sẽ từ chối. |
| Ẩn menu "Tài khoản" ở giao diện có đủ bảo mật không? | Không. Ẩn menu ([App.tsx:22-23](../../frontend/src/App.tsx)) chỉ để tiện dùng. Chặn thật nằm ở backend: Tester gọi `GET /api/users` sẽ nhận 403. Có thể demo bằng Swagger. |
| Prisma có chống SQL injection không? | Có. Prisma luôn dùng truy vấn tham số hoá, và dự án không có câu SQL ghép chuỗi nào. |
| Vì sao mật khẩu tối đa 72 ký tự? | bcrypt chỉ dùng 72 byte đầu tiên, phần dài hơn bị bỏ qua. Giới hạn sẵn để không ai lầm tưởng phần thừa có tác dụng. |
| Vì sao đăng nhập sai email hay sai mật khẩu đều báo cùng một câu? | Để không tiết lộ email nào có trong hệ thống ([auth.service.ts:17-19](../../backend/src/auth/auth.service.ts)). |

---

## Phần 4. Tiêu chí 3.3: Luồng xử lý, mô hình dữ liệu, kiến trúc

### 4.1. Kiến trúc trong một câu

> "Kiến trúc **ba tầng**: trình duyệt (React, cổng 5173) gọi REST API (NestJS, cổng 3000) qua HTTP/JSON kèm JWT; API gọi PostgreSQL (cổng 5433) qua Prisma. **Giao diện không bao giờ chạm trực tiếp vào CSDL**, nên mọi quy tắc đặt ở API là chặn được hết."

- **Một backend, chia module theo chức năng** (auth, users, projects, suites, test-cases, runs, common). Đây là kiến trúc monolith có module, không phải microservices.
- **Vì sao không dùng microservices?** Một người làm trong 8 tuần, một nghiệp vụ duy nhất, quy mô 2–5 người dùng. Microservices thêm chi phí mạng, triển khai và giao dịch phân tán mà không đem lại lợi ích gì ở quy mô này. Các module đã tách rõ ràng, sau này cần thì tách ra được.

### 4.2. Đường đi của một yêu cầu (thứ tự kiểm tra cố định)

```
Trình duyệt ─▶ JwtAuthGuard ─▶ RolesGuard ─▶ ValidationPipe ─▶ Controller ─▶ Service (luật nghiệp vụ) ─▶ Prisma ─▶ PostgreSQL
               401              403           400                              400 / 404                    409 (Filter)
```

**Vì sao theo thứ tự này?** Chưa biết người gọi là ai thì chưa thể xét quyền. Chưa có quyền thì chưa cần kiểm tra dữ liệu. Dữ liệu hợp lệ rồi mới xét quy tắc nghiệp vụ.

Muốn trình bày chi tiết từng dòng code (luồng "Tạo ca", 11 bước) thì xem [HIEU_DU_AN.md, Phần 4](HIEU_DU_AN.md#phần-4-đi-theo-một-yêu-cầu-qua-toàn-bộ-dự-án).

### 4.3. Mô hình dữ liệu: 8 bảng, mỗi bảng một câu

| Bảng | Một câu | Ràng buộc đáng nói |
| --- | --- | --- |
| `User` | Tài khoản, vai trò, trạng thái khoá | `email` UNIQUE; chỉ lưu `passwordHash` |
| `Project` | Một sản phẩm cần kiểm thử | `name` UNIQUE; `isArchived` để lưu trữ thay vì xoá |
| `TestSuite` | Nhóm ca theo chức năng | UNIQUE `(projectId, name)` |
| `TestCase` | Công thức kiểm thử lặp lại được | UNIQUE `(projectId, code)`; INDEX `(projectId, suiteId)` và `(projectId, priority)` để lọc nhanh |
| `TestStep` | Một bước kèm kết quả mong đợi | UNIQUE `(caseId, order)`; xoá ca thì xoá bước theo (CASCADE) |
| `TestRun` | Một lần chạy lại cho một phiên bản | `status` OPEN hoặc CLOSED, `closedAt` |
| `RunCase` | **Bản chụp** của ca trong đợt | `stepsSnapshot` JSON; `testCaseId` **SET NULL**; UNIQUE `(runId, testCaseId)` |
| `TestResult` | Kết quả hiện hành của một ca trong đợt | `runCaseId` UNIQUE, tức quan hệ 1–1 |

Code nằm ở [schema.prisma](../../backend/prisma/schema.prisma): `RunCase` ở dòng 137, `onDelete: SetNull` ở dòng 149.

### 4.4. Ba cơ chế bảo toàn lịch sử (trọng tâm của đề tài)

1. **Bản chụp:** sửa ca gốc thì đợt cũ không đổi.
2. **Không xoá dây chuyền:** xoá ca gốc thì `testCaseId` thành NULL, bản chụp còn nguyên. Dự án thì lưu trữ, không xoá.
3. **Khoá sau khi chốt:** đợt đã đóng không sửa được kết quả. Cần kiểm tra lại thì tạo đợt mới.

**"Bản chụp có vi phạm chuẩn hoá không?"** Có lặp dữ liệu, và đây là **lặp có chủ đích**. Chuẩn hoá nhằm tránh mâu thuẫn ở dữ liệu **đang dùng**. Bản chụp là dữ liệu **lịch sử**, phải phản ánh đúng thời điểm thực hiện, giống như hoá đơn ghi giá tại lúc mua chứ không tham chiếu giá hiện tại.

### 4.5. Câu hỏi "chuyện gì xảy ra nếu…" (giảng viên rất hay hỏi)

| Nếu… | Thì… | Chỉ vào |
| --- | --- | --- |
| Xoá ca gốc đã từng chạy trong đợt | Bản chụp và kết quả vẫn còn; `testCaseId` thành NULL. So sánh đợt sẽ ghép theo mã ca | schema.prisma:149; `compareRuns` dòng 62 |
| Hai người tạo cùng một mã ca cùng lúc | Ràng buộc UNIQUE ở CSDL chặn người thứ hai; Filter đổi lỗi P2002 thành **409** thay vì 500 | schema.prisma:104; filter dòng 11 |
| Tạo đợt mà lỗi giữa chừng | Giao dịch huỷ toàn bộ, không còn đợt dở dang. Tính nguyên tử do lệnh `create` lồng nhau của Prisma bảo đảm; TS-30 kiểm tra trường hợp dữ liệu sai thì không còn đợt nào được tạo | runs.service.ts:146; TS-30 |
| Gửi `caseIds` bị trùng hoặc lấy ca của dự án khác | Số ca tìm được khác số id gửi lên nên trả **400** | runs.service.ts:142-144 |
| Ghi kết quả vào đợt đã đóng | **400**, kết quả cũ giữ nguyên | results.service.ts:15 |
| Admin khoá Tester đang đăng nhập | Yêu cầu kế tiếp của Tester nhận **401**; giao diện tự đưa về trang đăng nhập | jwt-auth.guard.ts:49; api.ts:56; TS-14 |
| Client gửi thêm trường `role: "ADMIN"` | **400**, "Trường không được phép gửi lên" | setup-app.ts (`forbidNonWhitelisted`) |
| Ghi Không đạt mà bỏ trống mô tả | **400**, vì lập trình viên cần mô tả để tái hiện lỗi | results.service.ts:22 |
| Sửa dự án đã lưu trữ | **400** từ `getWritable` | projects.service.ts:48 |
| Xoá bộ còn ca | **409** | TS-24 |

### 4.6. Mã trạng thái HTTP dùng có chủ đích

**400** dữ liệu sai hoặc vi phạm quy tắc · **401** chưa biết bạn là ai · **403** biết bạn là ai nhưng không đủ quyền · **404** không tìm thấy · **409** trùng hoặc xung đột dữ liệu.

---

## Phần 5. Tiêu chí 3.4: Hạn chế và hướng phát triển

**Cách trả lời để được trọn điểm:** nêu hạn chế → hậu quả thực tế → hướng khắc phục **cụ thể** → mức độ khả thi. Đừng chỉ nói "em sẽ thêm AI". Hãy nói được cần thêm bảng gì, sửa module nào.

| # | Hạn chế | Hậu quả | Hướng phát triển cụ thể | Khả thi |
| --- | --- | --- | --- | --- |
| 1 | **Chưa đánh giá với người dùng bên ngoài** | Chưa có số liệu chứng minh nhanh hơn Excel | Dùng phiếu ở Phụ lục C: 3–5 người cùng làm một kịch bản trên Excel và trên TestFlow, đo thời gian tìm ca thụt lùi | Cao, chỉ cần 1–2 buổi |
| 2 | **Phân quyền ở mức toàn hệ thống**, chưa theo từng dự án | Tester thấy mọi dự án | Thêm bảng `ProjectMember(projectId, userId, role)`, thêm guard kiểm tra thành viên dự án | Cao, khoảng 1 tuần; không phải sửa các bảng cũ |
| 3 | **Token lưu ở `localStorage`** | Nếu trang bị lỗi XSS thì token có thể bị đánh cắp | Chuyển sang cookie `HttpOnly` + `SameSite`, thêm refresh token | Trung bình, phải xử lý thêm CSRF |
| 4 | **Chỉ lưu kết quả hiện hành** của mỗi ca trong đợt | Không biết ai sửa kết quả trước khi đóng đợt | Thêm bảng `TestResultLog` ghi mỗi lần cập nhật (nhật ký kiểm toán) | Cao, chỉ thêm một lệnh ghi trong `ResultsService.record` |
| 5 | **Đo hiệu năng trên một máy** (localhost) | Chưa tính độ trễ mạng | Triển khai lên máy chủ thật, đo lại bằng k6 | Cao |
| 6 | **"Đợt trước" xác định theo thời điểm tạo**, không theo số phiên bản | Tạo đợt cho bản vá cũ sau bản mới thì phép so sánh bị lệch | Cho người dùng chọn đợt để so sánh, hoặc sắp xếp theo phiên bản dạng semver | Cao |
| 7 | **Không liên kết với hệ thống quản lý lỗi** | Phải chép mô tả lỗi sang Jira hoặc GitHub Issues bằng tay | Thêm trường `issueUrl` vào `TestResult`, hoặc gọi API của GitHub Issues | Trung bình |
| 8 | **Chỉ hỗ trợ kiểm thử thủ công** | Kết quả kiểm thử tự động không đưa vào được | Nhập tệp JUnit XML từ CI, ánh xạ theo mã ca vào một đợt | Trung bình; tận dụng được `RunCase` có sẵn |
| 9 | **Chưa có tệp đính kèm** (ảnh chụp lỗi) | Mô tả lỗi chỉ có chữ | Lưu tệp lên dịch vụ lưu trữ đối tượng (S3), bảng `Attachment` | Trung bình |

**Câu chốt:** "Các hạn chế này em đã **ghi trung thực** ở mục 3.5.2 của báo cáo. Thiết kế CSDL hiện tại mở rộng được: hướng 2, 4, 6, 7 chỉ cần **thêm** bảng hoặc trường, không phải sửa cấu trúc cũ."

---

## Phần 6. Câu hỏi bẫy và cách xử lý

| Câu hỏi bẫy | Cách trả lời |
| --- | --- |
| "Cái này có sẵn TestRail rồi, làm lại để làm gì?" | TestRail là phần mềm trả phí, nhiều tính năng, dành cho tổ chức lớn. TestFlow tối giản cho nhóm 2–5 người, miễn phí, tự cài đặt được. Mục tiêu học tập là tự thiết kế được cơ chế bảo toàn lịch sử và so sánh hồi quy, chứ không phải cạnh tranh với TestRail. |
| "Tỷ lệ đạt cao thì phát hành được chứ?" | TestFlow **không** quyết định phát hành; nó chỉ cung cấp số liệu. Hơn nữa, tỷ lệ đạt có thể tăng mà vẫn có ca thụt lùi: ở bản 1.1, tỷ lệ đạt tăng từ 90,5% lên 95,5% nhưng TC_LOGIN_02 hỏng. Đó chính là lý do có chức năng so sánh với đợt trước. |
| "Code này em tự viết không?" | Đừng chối, cũng đừng nói quá. Hãy mở file và giải thích một hàm bất kỳ, ví dụ `compareRuns` hoặc `JwtAuthGuard`. Giảng viên kiểm tra mức hiểu, và tự giải thích trôi chảy là bằng chứng tốt nhất. |
| "Sửa thử chỗ này xem" (sửa code tại chỗ) | Luyện trước ở [HIEU_DU_AN.md, Phần 7](HIEU_DU_AN.md#phần-7-tự-kiểm-tra-làm-thật-đừng-chỉ-đọc). Các thay đổi hay gặp: đổi công thức tỷ lệ đạt, thêm một quy tắc vào DTO, đổi hạn token trong `.env`. |
| "Nếu có 1 triệu ca thì sao?" | Danh sách đã phân trang (tối đa 100 dòng mỗi trang) và có chỉ mục trên các cột lọc. Phần nặng nhất là thống kê đợt: khi đó nên đếm bằng `GROUP BY` trong CSDL thay vì đếm trong ứng dụng, và thêm chỉ mục full-text cho ô tìm kiếm. |
| Câu không biết | "Phần này em chưa tìm hiểu kỹ. Theo em hiểu thì… Nếu làm tiếp, em sẽ…". Nói rõ phạm vi đã làm và đánh đổi đã chọn. **Không đoán.** |

---

## Phần 7. Số liệu phải thuộc

| Hạng mục | Con số |
| --- | --- |
| Quy mô hệ thống | 2 tác nhân · 15 Use Case · 23 yêu cầu chức năng (6 nhóm) · 17 quy tắc nghiệp vụ · 8 bảng · 32 API · 12 màn hình |
| Biểu đồ | 1 Use Case tổng quát + 4 phân rã · 1 Activity · 1 lớp · 3 Sequence · 1 ERD |
| Dữ liệu mẫu | 3 tài khoản · 2 dự án · 7 bộ · 34 ca · 47 bước · 3 đợt (mục tiêu: 2 dự án, ≥ 30 ca, 3 đợt) |
| Kiểm thử | 15 unit test · 47 tình huống API (TS-01 đến TS-47) · 3 luồng E2E · đạt 100% |
| Hiệu năng | 1.000 ca, 5 người dùng ảo, 30 giây: p50 15 ms · **p95 33 ms** · p99 41 ms (mục tiêu dưới 1 giây) |
| Bảo mật | bcrypt 10 vòng · JWT hết hạn 8 giờ · mật khẩu 8–72 ký tự, có cả chữ và số |
| Ví dụ hồi quy | Bản 1.0: 90,5% → bản 1.1: 95,5%, nhưng TC_LOGIN_02 bị thụt lùi |
| Báo cáo | 75 trang · slide 19 trang |

---

## Phần 8. Việc còn lại để hoàn thành và nộp bài

Đề tài thuộc **chủ đề mở, mã đề 108** (theo đề cương). Hãy xác nhận lại mã đề chính thức với giảng viên.

- [ ] Đổi tên tệp theo quy định đề thi: **`<Mã đề>_<MSSV>-<Tên SV>_Bài thi.pdf`**, ví dụ `108_20233802-TranDucTruong_Bai thi.pdf`. Hỏi giảng viên có dùng dấu tiếng Việt trong tên tệp không.
- [ ] Phiếu đánh giá mức độ hoàn thành: **`<Mã đề>_<Tên nhóm>_Phiếu đánh giá.pdf`**, scan bản có **ký tay**. Nộp thiếu phiếu bị **trừ 0,5 điểm**. Làm cá nhân vẫn nên nộp.
- [ ] Điền mức tự đánh giá trong phiếu, ký tay rồi scan.
- [ ] Diễn tập 2 lần: giới thiệu 60 giây, demo 5 phút, rồi tự hỏi tự trả lời Phần 2 đến Phần 5 của tệp này.
- [ ] Hôm bảo vệ: chạy `npm run start:seed` để đưa dữ liệu về trạng thái chuẩn; mở sẵn Swagger, Excel, và hai cửa sổ trình duyệt (Tester và Admin ẩn danh).

---

## Phần 9. Tự kiểm tra 10 phút trước khi vào phòng

Che phần trả lời, tự nói thành tiếng. Câu nào vấp thì quay lại phần tương ứng.

1. Giới thiệu đề tài trong 60 giây. *(Phần 1)*
2. Đi xuyên suốt UC09 Tạo đợt: Use Case → Activity → Class → Sequence → code → kiểm thử. *(2.2)*
3. «include» khác «extend»; hợp thành khác kết tập trong biểu đồ lớp. *(2.3)*
4. JWT có mã hoá không? Vì sao vẫn đọc lại CSDL ở mỗi yêu cầu? *(3.2e)*
5. bcrypt khác SHA-256 ở điểm nào? *(3.1)*
6. `compareRuns` hoạt động thế nào, độ phức tạp bao nhiêu? *(3.2b)*
7. Vì sao tỷ lệ đạt không chia cho tổng số ca? *(3.2a)*
8. Thứ tự Guard → Pipe → Service, và vì sao theo thứ tự đó? *(4.2)*
9. Xoá ca gốc thì chuyện gì xảy ra với lịch sử? *(4.5)*
10. Bản chụp có vi phạm chuẩn hoá không? *(4.4)*
11. 401 khác 403. *(4.6)*
12. Ba hạn chế lớn nhất và hướng khắc phục khả thi. *(Phần 5)*
