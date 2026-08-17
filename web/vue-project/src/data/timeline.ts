export interface TimelineEvent {
  year: number
  title: string
  type: 'birth' | 'marriage' | 'achievement' | 'move' | 'death' | 'milestone'
  description: string
  location: string
  person?: string
  image?: string
}

export const timelineEvents: TimelineEvent[] = [
  {
    year: 1938,
    title: '张大山出生',
    type: 'birth',
    description: '在山东济南的一个书香门第出生，是家中的长子。',
    location: '山东济南',
    person: '张大山',
  },
  {
    year: 1942,
    title: '李秀兰出生',
    type: 'birth',
    description: '在山东青岛出生，从小贤惠能干。',
    location: '山东青岛',
    person: '李秀兰',
  },
  {
    year: 1958,
    title: '张大山考入清华大学',
    type: 'achievement',
    description: '以优异成绩考入清华大学工程系，成为村里第一个大学生。',
    location: '北京',
    person: '张大山',
  },
  {
    year: 1965,
    title: '张大山与李秀兰结婚',
    type: 'marriage',
    description: '经人介绍相识，两人在山东举办了简单而温馨的婚礼。',
    location: '山东济南',
  },
  {
    year: 1970,
    title: '张明出生',
    type: 'birth',
    description: '张家长子在北京出生，取名"明"，寓意光明。',
    location: '北京',
    person: '张明',
  },
  {
    year: 1973,
    title: '张建国出生',
    type: 'birth',
    description: '张家二子出生。',
    location: '北京',
    person: '张建国',
  },
  {
    year: 1988,
    title: '第一次全家旅行',
    type: 'milestone',
    description: '三代人第一次一起去了北戴河，留下了最珍贵的家庭合影。',
    location: '北戴河',
  },
  {
    year: 1995,
    title: '张小雨出生',
    type: 'birth',
    description: '孙女出生，奶奶李秀兰高兴得一晚上没睡。',
    location: '北京',
    person: '张小雨',
  },
  {
    year: 1998,
    title: '张小宇出生',
    type: 'birth',
    description: '孙子出生，爷爷张大山亲手写了一幅字："天行健"。',
    location: '北京',
    person: '张小宇',
  },
  {
    year: 2008,
    title: '北京奥运会全家观赛',
    type: 'milestone',
    description: '全家一起观看了北京奥运会开幕式，爷爷激动得热泪盈眶。',
    location: '北京',
  },
  {
    year: 2019,
    title: '张大山离世',
    type: 'death',
    description: '爷爷在睡梦中安详离世，享年81岁。留下的书法和故事成为家族最珍贵的遗产。',
    location: '北京',
    person: '张大山',
  },
  {
    year: 2022,
    title: '李秀兰离世',
    type: 'death',
    description: '奶奶追随爷爷而去，享年80岁。她留下的菜谱和温暖回忆永远被家人铭记。',
    location: '北京',
    person: '李秀兰',
  },
  {
    year: 2024,
    title: '启动"家族记忆"项目',
    type: 'milestone',
    description: '家族第三代决定用数字技术永久保存家族故事和记忆。',
    location: '北京',
  },
]
