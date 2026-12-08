# Từ điển dữ liệu ClubCompass

Dữ liệu chính nằm trong `src/data`. Đặt `null` cho giá trị đơn chưa biết và `[]` cho danh sách chưa có thông tin. Giá trị `0` của `monthlyFee` nghĩa là miễn phí. Mọi ngày xác minh, ngày đánh giá và ngày cập nhật tuân theo ISO 8601 dạng `YYYY-MM-DD`.

## Hồ sơ CLB

| Trường | Kiểu và ý nghĩa |
|---|---|
| `id`, `slug`, `name`, `shortName?` | Chuỗi. ID và slug duy nhất và ổn định. Slug chữ thường không dấu, phân tách bằng gạch nối. |
| `category`, `tagline`, `description` | Mã từ `categories.json`, giới thiệu một dòng và mô tả đầy đủ. |
| `coverImageUrl?`, `logoUrl?` | URL HTTP(S) hoặc tài nguyên hiện hữu dưới `public/images`. Ghi `isCoverIllustrative: true` khi cover là ảnh minh họa. |
| `featured?`, `isDemo` | Boolean. `featured` dùng chọn hồ sơ trên trang chủ. `isDemo` đánh dấu hồ sơ minh họa. |
| `activities[]` | `name`, `description`, `type` từ mã hoạt động Q5 và `frequency?`. |
| `departments[]` | `name`, `description`, `roleTags[]` từ Q8 và `skillTags[]?` từ Q3. |
| `benefits[]`, `achievements[]`, `requirements[]` | Chuỗi. Chỉ nhập thành tích và điều kiện khi có nguồn. |
| `schedule` | `null` hoặc đối tượng `type`, `sessions[]`, `description`. Loại `FIXED`, `FLEXIBLE` hoặc `UNKNOWN`. Mỗi buổi có `day` từ `MONDAY` đến `SUNDAY`, `timeSlot` là `MORNING`, `AFTERNOON` hay `EVENING` và `required` là boolean. |
| `monthlyFee`, `weeklyHours` | Số không âm hoặc `null`. Đơn vị VNĐ/tháng và giờ/tuần. |
| `commitmentLevel` | `LOW` linh hoạt, `MEDIUM` đều đặn, `HIGH` cần nhiều trách nhiệm hoặc `null`. |
| `recruitment` | `null` hoặc `period`, `targetAudience`, `criteria[]`, `fanpageUrl`, `applicationUrl`. Hai URL và thông tin dạng chuỗi có thể là `null`. Ghi thời điểm và điều kiện có nguồn. |
| `gallery[]` | `id`, `type` (`IMAGE` hoặc `VIDEO`), `url`, `thumbnailUrl?`, `caption?`, `sourceUrl?`, `isIllustrative`. URL ảnh có thể dùng đường dẫn cục bộ. |
| `matchingProfile` | `interestTags`, `goalTags`, `activityTags`, `skillTags`, `environmentTags`, `experienceTags`, `roleTags`, `outcomeTags` là các mảng mã từ danh mục/câu hỏi. `beginnerFriendly` và `experienceRequired?` là boolean hoặc `null`. |
| `sources[]` | `name`, `url`, `checkedAt` và `description?`. URL và ngày có thể để `null` khi chưa có. Ghi nguồn xác minh hồ sơ ở đây và nguồn ảnh ở gallery. |
| `lastUpdatedAt` | Ngày cập nhật hồ sơ hoặc `null`. |

Ví dụ, hồ sơ minh họa `c02` có `monthlyFee: 0`, `weeklyHours: 4`, `commitmentLevel: "MEDIUM"` và `lastUpdatedAt: null`. Lịch ghi sáng thứ Bảy bắt buộc, tối thứ Sáu tự chọn.

## Danh mục, câu hỏi và đánh giá

- `categories.json` dùng mã `id` ổn định, tên tiếng Việt, mô tả, tên icon Lucide được ánh xạ và màu của danh mục.
- `questions.json` dùng `version`, bốn `stages`, mỗi chặng bốn câu. Câu hỏi có mã, tiêu đề, kiểu, cờ bắt buộc, giới hạn và các lựa chọn. Lịch dùng giá trị cặp `DAY:TIME_SLOT`, với hai lựa chọn loại trừ là `flexible` và `unknown`.
- `reviews.json` dùng `id`, `clubId`, `reviewerName`, `reviewerRole` (`CURRENT_MEMBER` hoặc `FORMER_MEMBER`), `rating` nguyên 1–5, `comment`, `reviewedAt`, `membershipVerified`, `publicationConsent`. Chỉ đưa đánh giá đủ điều kiện công khai vào bộ dữ liệu phát hành.

`npm run validate:data` kiểm tra ràng buộc cấu trúc và tham chiếu. Nhóm cần xác minh thực tế trước khi cập nhật cờ, nguồn hoặc ngày.
