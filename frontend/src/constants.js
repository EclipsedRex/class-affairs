export const TOKEN_KEY = 'class_affairs_token';
export const USER_KEY = 'class_affairs_user';

/** 事务类型元数据：值（与后端枚举一致）→ 界面展示 */
export const TYPE_LIST = [
  {
    value: 'notice',
    label: '通知公告',
    icon: 'megaphone',
    color: '#1E5B49',
    soft: '#DDEBE4',
  },
  {
    value: 'activity',
    label: '活动报名',
    icon: 'flag',
    color: '#C4532D',
    soft: '#F8E4DA',
  },
  {
    value: 'leave',
    label: '请假条',
    icon: 'calendar',
    color: '#9A6B16',
    soft: '#F5EAD0',
  },
  {
    value: 'duty',
    label: '值日安排',
    icon: 'clipboardCheck',
    color: '#2F5D8A',
    soft: '#E1EAF3',
  },
];

export const TYPE_META = Object.fromEntries(TYPE_LIST.map((item) => [item.value, item]));

export const ROLE_LABEL = {
  admin: '管理员',
  committee: '班委',
  student: '同学',
};

export const STATUS_LABEL = {
  open: '进行中',
  closed: '已截止',
};
