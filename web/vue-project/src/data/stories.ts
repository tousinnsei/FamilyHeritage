export interface Story {
  id: number
  title: string
  content: string
  aiSummary: string
  cover: string
  date: string
  author: string
  persons: string[]
  readTime: string
  featured?: boolean
}

export const stories: Story[] = [
  {
    id: 1,
    title: '爷爷第一次见到奶奶的那一天',
    content: '1963年的春天，经邻居王大妈介绍，张大山第一次见到了李秀兰。那天她穿着一件淡蓝色的碎花裙子，站在院子里的槐树下...',
    aiSummary: '一段始于1963年春天的爱情故事',
    cover: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=500&fit=crop',
    date: '2024-03-15',
    author: '张明',
    persons: ['张大山', '李秀兰'],
    readTime: '8 分钟',
    featured: true,
  },
  {
    id: 2,
    title: '我们家的第一套房子',
    content: '1978年，爷爷用攒了十年的积蓄，在北京买下了第一套两居室。虽然只有60平米，但那是全家人的骄傲...',
    aiSummary: '一个家庭在北京扎根的故事',
    cover: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&h=500&fit=crop',
    date: '2024-02-20',
    author: '张建国',
    persons: ['张大山'],
    readTime: '6 分钟',
  },
  {
    id: 3,
    title: '1987年的春节',
    content: '那是记忆中最热闹的一个春节。爷爷奶奶、爸爸妈妈、二叔三叔，所有人都聚在了一起...',
    aiSummary: '一大家人最温暖的春节记忆',
    cover: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&h=500&fit=crop',
    date: '2024-01-25',
    author: '张明',
    persons: ['全家'],
    readTime: '10 分钟',
    featured: true,
  },
  {
    id: 4,
    title: '奶奶的厨房秘方',
    content: '奶奶有一本泛黄的手写菜谱，里面记录着她一辈子最拿手的50道菜。每一道菜的背后，都有一个故事...',
    aiSummary: '一本菜谱里的家族温情',
    cover: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&h=500&fit=crop',
    date: '2023-12-10',
    author: '王芳',
    persons: ['李秀兰'],
    readTime: '7 分钟',
  },
  {
    id: 5,
    title: '写给未来的你',
    content: '亲爱的孩子们，当你读到这封信的时候，我可能已经不在了。但我想让你们知道...',
    aiSummary: '一封跨越时间的家书',
    cover: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&h=500&fit=crop',
    date: '2023-11-01',
    author: '张明',
    persons: ['张小雨', '张小宇'],
    readTime: '5 分钟',
  },
  {
    id: 6,
    title: '爷爷的书法人生',
    content: '退休后的爷爷每天清晨五点起床，铺开宣纸，研好墨，开始练字。他说："写字如做人，要一笔一画，堂堂正正。"',
    aiSummary: '书法里的家族精神传承',
    cover: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&h=500&fit=crop',
    date: '2023-09-15',
    author: '张小雨',
    persons: ['张大山'],
    readTime: '9 分钟',
  },
]
