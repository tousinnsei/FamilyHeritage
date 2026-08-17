export interface Memory {
  id: number
  title: string
  date: string
  location: string
  category: 'photo' | 'video' | 'audio' | 'document' | 'letter'
  image: string
  persons: string[]
  description: string
  favorite?: boolean
}

export const memories: Memory[] = [
  {
    id: 1,
    title: '1988年北戴河全家福',
    date: '1988-08-15',
    location: '北戴河',
    category: 'photo',
    image: 'https://images.unsplash.com/photo-1609220136736-443140cffec6?w=600&h=450&fit=crop',
    persons: ['张大山', '李秀兰', '张明', '张建国'],
    description: '三代人在北戴河海边拍的第一张全家福。',
    favorite: true,
  },
  {
    id: 2,
    title: '爷爷的书法作品',
    date: '2015-06-20',
    location: '北京',
    category: 'photo',
    image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&h=450&fit=crop',
    persons: ['张大山'],
    description: '爷爷晚年最爱的一幅书法："家和万事兴"。',
  },
  {
    id: 3,
    title: '奶奶包饺子',
    date: '2018-02-15',
    location: '北京',
    category: 'video',
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=600&h=450&fit=crop',
    persons: ['李秀兰'],
    description: '2018年除夕，奶奶在厨房包饺子的温馨画面。',
    favorite: true,
  },
  {
    id: 4,
    title: '爸爸讲述家族故事',
    date: '2023-05-10',
    location: '北京',
    category: 'audio',
    image: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=600&h=450&fit=crop',
    persons: ['张明'],
    description: '父亲在家族聚会上讲述爷爷年轻时的故事。',
  },
  {
    id: 5,
    title: '1976年结婚照',
    date: '1976-10-01',
    location: '山东济南',
    category: 'photo',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&h=450&fit=crop',
    persons: ['张大山', '李秀兰'],
    description: '爷爷奶奶的结婚照片，简单而幸福。',
    favorite: true,
  },
  {
    id: 6,
    title: '小雨的建筑设计获奖',
    date: '2022-11-20',
    location: '上海',
    category: 'photo',
    image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&h=450&fit=crop',
    persons: ['张小雨'],
    description: '小雨的建筑设计作品获得了国际大奖。',
  },
  {
    id: 7,
    title: '2008年奥运会全家',
    date: '2008-08-08',
    location: '北京',
    category: 'photo',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&h=450&fit=crop',
    persons: ['全家'],
    description: '北京奥运会开幕式当晚，全家在天安门前的合影。',
  },
  {
    id: 8,
    title: '妈妈的来信',
    date: '2020-03-15',
    location: '北京',
    category: 'letter',
    image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&h=450&fit=crop',
    persons: ['王芳'],
    description: '疫情期间妈妈写给全家的家书，温暖而感人。',
  },
  {
    id: 9,
    title: '家族旅行 - 云南',
    date: '2019-10-01',
    location: '云南丽江',
    category: 'photo',
    image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&h=450&fit=crop',
    persons: ['全家'],
    description: '国庆假期全家的云南之旅。',
  },
]
