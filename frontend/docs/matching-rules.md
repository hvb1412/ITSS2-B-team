# Quy tắc đề xuất theo ưu tiên

Thuật toán nằm trong `src/services/recommendation.service.ts`. Nó tính mức độ đáp ứng mong muốn và điều kiện tham gia từ câu trả lời và dữ liệu CLB.

## Bộ câu hỏi

| Chặng | Câu | Câu trả lời được dùng vào đâu |
|---|---:|---|
| Điều bạn muốn đạt được | 1 | Mục tiêu chính → `goalTags`, 50% điểm mục tiêu |
| | 2 | Lĩnh vực quan tâm, tối đa 3 → `interestTags` |
| | 3 | Kỹ năng muốn cải thiện, tối đa 3 → `skillTags`, 25% điểm mục tiêu |
| | 4 | Tình huống cuối học kỳ → `outcomeTags`, 25% điểm mục tiêu |
| Trải nghiệm bạn mong muốn | 5 | Hoạt động yêu thích, tối đa 3 → `activityTags` |
| | 6 | Tình huống buổi chiều rảnh → `experienceTags` |
| | 7 | Môi trường mong muốn → `environmentTags` |
| | 8 | Vai trò muốn thử, tối đa 2 → `roleTags` |
| Điều kiện tham gia | 9 | Các ô ngày/khung giờ rảnh, linh hoạt hoặc chưa rõ |
| | 10 | Số giờ tối đa mỗi tuần |
| | 11 | Ngân sách tối đa mỗi tháng |
| | 12 | Khả năng cam kết |
| Ưu tiên và lựa chọn | 13 | Kinh nghiệm để giải thích hỗ trợ người mới hoặc điều kiện kinh nghiệm đã công bố |
| | 14 | Mức linh hoạt để tổ chức nhóm cần cân nhắc |
| | 15 | Tiêu chí ưu tiên để xác định trọng số |
| | 16 | Mức muốn khám phá để hiện các lựa chọn có căn cứ ngoài lĩnh vực đã chọn |

Nội dung nguyên văn, thứ tự và mã từng lựa chọn được lưu trong [questions.json](../src/data/questions.json). Các đáp án loại trừ như “Chưa xác định” thay thế lựa chọn đang có.

## Cách tính

**Mong muốn** gồm sở thích, mục tiêu và trải nghiệm. Câu chọn một đáp án chấm 100 khi có thẻ tương ứng và 0 khi có dữ liệu nhưng không thấy thẻ đó. Sở thích và các lựa chọn thay thế về hoạt động hoặc vai trò dùng mốc 80 cho lần khớp đầu, thêm 10 mỗi lần khớp tiếp theo, tối đa 100. Các kỹ năng muốn rèn đồng thời dùng tỷ lệ số kỹ năng khớp trên số kỹ năng chọn. Q5–Q8 có trọng số nội bộ bằng nhau.

**Điều kiện** gồm lịch 35%, giờ 25%, chi phí 25% và cam kết 15%. Lịch so theo từng cặp, tính tỷ lệ khớp của các buổi bắt buộc. Nếu có lịch cố định và chỉ có buổi tự chọn, khớp một buổi là 100. Lịch CLB có tính linh hoạt được xác nhận và có thể đối chiếu khi sinh viên đã trả lời về lịch. Câu trả lời lịch sinh viên “Linh hoạt” với CLB có buổi cố định cần kiểm tra thêm. Giờ linh hoạt bỏ khỏi phép tính do chưa khai báo giới hạn cụ thể. Các điều kiện số chấm 100 trong giới hạn và 0 khi vượt. Ngân sách không giới hạn cho điểm 100 khi phí CLB đã biết. Mức cam kết xếp theo LOW, MEDIUM, HIGH.

| Ưu tiên Q15 | Sở thích | Mục tiêu | Trải nghiệm | Điều kiện |
|---|---:|---:|---:|---:|
| Sở thích | 45% | 20% | 15% | 20% |
| Mục tiêu | 20% | 45% | 15% | 20% |
| Trải nghiệm | 20% | 20% | 40% | 20% |
| Điều kiện | 20% | 20% | 15% | 45% |

Trong mỗi nhóm và tổng điểm, bỏ qua phần thiếu dữ liệu, tính tổng điểm nhân trọng số rồi chia cho tổng trọng số còn lại. Nếu toàn bộ phần cần tính thiếu dữ liệu thì trả `null`. Tỷ lệ có dữ liệu dùng trọng số tính được đến mức tiêu chí, dùng khi cần phân xử đồng điểm.

Ví dụ, nếu ưu tiên điều kiện và bốn nhóm có điểm lần lượt 80, 90, 70 và 100 thì tổng là `80 × 0,20 + 90 × 0,20 + 70 × 0,15 + 100 × 0,45 = 89,5`. Giao diện làm tròn thành **90%**. Nếu không tính được sở thích thì ba nhóm còn lại chia cho `0,80` và cho **91,875** trước khi làm tròn.

## Cách đọc kết quả

- **Phù hợp với điều kiện hiện tại** khi bốn điều kiện thực tế đều đủ dữ liệu và đều khớp. **Cần cân nhắc** khi có xung đột lịch, giờ, chi phí hoặc cam kết. **Cần tìm hiểu thêm** khi thiếu dữ liệu và chưa phát hiện xung đột.
- Danh sách đầy đủ sắp điểm giảm dần. Đồng điểm ưu tiên hồ sơ chưa có xung đột, sau đó tỷ lệ dữ liệu có thể chấm và cuối cùng là ID. Điểm thiếu xếp cuối.
- Đề xuất chính chọn tối đa ba CLB đã xác định phù hợp điều kiện. Khi chưa có CLB đủ điều kiện, nhóm gần nhất giữ nguyên trạng thái trên từng hồ sơ. Q14 ưu tiên trình bày riêng xung đột khi giới hạn của sinh viên chặt. Với Q16, lựa chọn ngoài lĩnh vực dựa trên mục tiêu, kỹ năng hoặc kết quả mong muốn thực sự có trong hồ sơ.
- Checklist dùng nhãn rõ ràng cùng icon. Các nhóm mong muốn từ 80 điểm là phù hợp. Điều kiện thực tế cần đạt 100. Câu 13 thêm giải thích về kinh nghiệm khi có căn cứ. Điểm hỗ trợ quyết định và tình trạng tuyển vẫn cần kiểm tra với CLB.
