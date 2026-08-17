export interface DigitalHuman {
  id: number
  name: string
  lifespan: string
  relationship: string
  avatar: string
  completion: number
  status: 'active' | 'preserved' | 'building'
  voiceStatus: 'recorded' | 'partial' | 'none'
  photoCount: number
  storyCount: number
  conversationCount: number
  lifeEvents: number
  bio: string
}

export const digitalHumans: DigitalHuman[] = [
  {
    id: 1,
    name: '张大山',
    lifespan: '1938—2019',
    relationship: '爷爷',
    avatar: 'https://images.unsplash.com/photo-1581579438747-104c53d7fbc4?w=300&h=300&fit=crop&crop=face',
    completion: 87,
    status: 'active',
    voiceStatus: 'recorded',
    photoCount: 86,
    storyCount: 8,
    conversationCount: 234,
    lifeEvents: 42,
    bio: '退休工程师，一生热爱书法和京剧。年轻时从山东到北京创业。',
  },
  {
    id: 2,
    name: '李秀兰',
    lifespan: '1942—2022',
    relationship: '奶奶',
    avatar: 'https://images.unsplash.com/photo-1559523161-0fc0d8b38a7a?w=300&h=300&fit=crop&crop=face',
    completion: 72,
    status: 'preserved',
    voiceStatus: 'partial',
    photoCount: 72,
    storyCount: 6,
    conversationCount: 156,
    lifeEvents: 38,
    bio: '温柔善良的家庭主妇，擅长做各种传统美食。',
  },
  {
    id: 3,
    name: '张建国',
    lifespan: '1973—',
    relationship: '二叔',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face',
    completion: 15,
    status: 'building',
    voiceStatus: 'none',
    photoCount: 28,
    storyCount: 1,
    conversationCount: 12,
    lifeEvents: 10,
    bio: '企业家，在广州经营一家科技公司。正在记录自己的人生故事。',
  },
]
