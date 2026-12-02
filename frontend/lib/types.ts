export type NewsItem = {
  id: string;
  title: string;
  content: string;
  tag: string | null;
  sourceUrl: string | null;
  source: string | null;
  createdAt: string;
  author: { id: string; username: string; avatarUrl: string | null } | null;
};

export type ThreadSummary = {
  id: string;
  title: string;
  imageUrl: string | null;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: string;
  lastPostAt: string | null;
  viewsCount: number;
  author: { id: string; username: string; avatarUrl: string | null } | null;
  category: { id: string; name: string; slug: string } | null;
  _count: { posts: number };
};

export type ThreadDetail = {
  id: string;
  title: string;
  imageUrl: string | null;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: string;
  lastPostAt: string | null;
  viewsCount: number;
  author: {
    id: string;
    username: string;
    reputation: number;
    avatarUrl: string | null;
  } | null;
  category: { id: string; name: string; slug: string } | null;
  posts: PostItem[];
};

export type PostItem = {
  id: string;
  content: string;
  createdAt: string;
  isEdited: boolean;
  author: {
    id: string;
    username: string;
    reputation: number;
    avatarUrl: string | null;
  };
};

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  postsCount: number;
  threadsCount: number;
  parent: { id: string; name: string; slug: string } | null;
  children: CategorySummary[];
  _count: { threads: number };
};
