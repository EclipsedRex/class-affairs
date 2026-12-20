-- =============================================================
-- 演示数据（教学演示环境：登录由前端选择演示账号完成，不校验密码）
-- 时间均基于当前时刻的相对偏移生成，方便随时重置演示数据
-- =============================================================

INSERT INTO user (username, display_name, role, avatar_color) VALUES
  ('admin',  '张老师', 'admin',     '#B4532A'),
  ('linyy',  '林晓雨', 'committee', '#1F6F5C'),
  ('chenza', '陈子昂', 'committee', '#2F5D8A'),
  ('wangzh', '王梓涵', 'student',   '#7A5AA6'),
  ('lisiqi', '李思琪', 'student',   '#A6893B');

INSERT INTO affair (title, description, type, location, starts_at, deadline, capacity, publisher_id, status, created_at) VALUES
  ('秋季运动会方阵队员招募',
   '学院秋季运动会将于下周五举行，现招募方阵队员 30 名。训练时间为周二、周四傍晚 18:30–19:30，地点在操场东侧。请报名的同学准时参加训练，如时间有冲突请提前联系体育委员。',
   'activity', '校田径场',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+6 days', 'start of day', '+6 hours'),   -- 当地 14:00 集合
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+3 days', 'start of day', '+14 hours'),  -- 当地 22:00 截止
   30, 3, 'open', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 days')),
  ('关于本周五晚自习暂停的通知',
   '因学校电路检修，本周五 18:30 起三号教学楼停电，晚自习暂停一次。请同学们合理安排时间，注意用电安全，不要在教学楼内使用明火。',
   'notice', '三号教学楼', NULL, NULL, NULL, 1, 'open',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 days')),
  ('王梓涵 · 病假申请',
   '因感冒发烧，需前往校医院就诊并休息半天，申请半天课程请假。相关诊断证明已提交给辅导员，请老师批准。',
   'leave', '校医院',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+1 days', 'start of day'),               -- 当地 08:00 开始
   NULL, NULL, 4, 'open',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-6 hours')),
  ('第 12 周教室值日安排',
   '本周值日由第三小组负责，范围为 A305 教室及走廊。请当天值日的同学在晚自习结束后完成清扫，并关好门窗、切断电源。',
   'duty', 'A305 教室',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+4 days', 'start of day', '+10 hours'),  -- 当地 18:00 开始
   NULL, NULL, 2, 'open',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-3 days')),
  ('班级读书分享会 · 第 4 期',
   '本期分享书目为《人类简史》，每位分享同学准备 5 分钟发言，活动结束后有自由讨论环节，欢迎旁听。地点在图书馆研讨室 203。',
   'activity', '图书馆研讨室 203',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+9 days', 'start of day', '+7 hours'),   -- 当地 15:00 开始
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+7 days', 'start of day', '+10 hours'),  -- 当地 18:00 截止
   12, 2, 'open', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 days')),
  ('关于开展反诈主题班会的通知',
   '为增强同学们的安全防范意识，本周三 15:00 在 B201 教室召开反诈主题班会，请全体同学准时参加，班会将进行签到。',
   'notice', 'B201 教室',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+2 days', 'start of day', '+7 hours'),   -- 当地 15:00 开始
   NULL, NULL, 1, 'open',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-5 days')),
  ('期中复习资料整理志愿岗',
   '需要 5 名同学协助整理并录入各科期中复习资料，工作时间约 2 小时，可计入志愿服务时长。',
   'activity', '班级自习室',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-2 days', 'start of day', '+6 hours'),   -- 当地 14:00 开始
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-4 days', 'start of day', '+4 hours'),   -- 当地 12:00 截止
   5, 2, 'closed', strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-9 days')),
  ('李思琪 · 事假申请',
   '因家中临时有事需回家一天，申请全天请假，落下的课程会向同学借笔记补上。',
   'leave', '校外',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '+7 days', 'start of day'),               -- 当地 08:00 开始
   NULL, NULL, 5, 'open',
   strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 days'));
