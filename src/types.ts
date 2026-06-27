export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  role: 'admin' | 'user';
  createdAt: string;
}

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: 'audio' | 'video' | 'post' | 'vfx';
  fileURL: string;
  coverURL: string;
  isPublic: boolean;
  allowDownload: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  receiverId: string;
  message: string;
  mediaURL?: string;
  createdAt: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
}
